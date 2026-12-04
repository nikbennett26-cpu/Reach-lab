package com.rsm.reachlab;

import android.app.Activity;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import java.util.Collections;
import java.util.List;

/**
 * One-time "Pro" unlock through Google Play Billing, exposed to the page as window.RLBilling.
 * The page calls buy(), restore() and price(); this class calls back window.rlProResult(ok, msg)
 * and window.rlProSync(owned) (see src/js/29c-paywall.js).
 * Create an in-app product (one-time, not a subscription) with the id PRODUCT_ID in the Play Console.
 */
public class BillingBridge implements PurchasesUpdatedListener {
    static final String PRODUCT_ID = "reachlab_pro";

    private final Activity act;
    private final WebView web;
    private final BillingClient client;
    private ProductDetails details;
    private volatile String price = "";

    public BillingBridge(Activity a, WebView w) {
        act = a;
        web = w;
        client = BillingClient.newBuilder(a)
                .setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .build();
        connect(true);
    }

    private void connect(final boolean syncAfter) {
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult r) {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) return;
                loadDetails();
                if (syncAfter) checkOwned(false);
            }

            @Override
            public void onBillingServiceDisconnected() { /* reconnects the next time the page asks */ }
        });
    }

    private void loadDetails() {
        QueryProductDetailsParams p = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(
                        QueryProductDetailsParams.Product.newBuilder()
                                .setProductId(PRODUCT_ID)
                                .setProductType(BillingClient.ProductType.INAPP)
                                .build()))
                .build();
        client.queryProductDetailsAsync(p, (r, list) -> {
            if (r.getResponseCode() == BillingClient.BillingResponseCode.OK && list != null && !list.isEmpty()) {
                details = list.get(0);
                ProductDetails.OneTimePurchaseOfferDetails o = details.getOneTimePurchaseOfferDetails();
                if (o != null) price = o.getFormattedPrice();
            }
        });
    }

    /** Asks Play what the user owns. quiet=false also tells the page when nothing was found. */
    private void checkOwned(final boolean tell) {
        client.queryPurchasesAsync(
                QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
                (r, purchases) -> {
                    if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        if (tell) js("rlProResult(false,'Could not reach Google Play.')");
                        return;
                    }
                    boolean owned = false;
                    for (Purchase pu : purchases) if (handle(pu)) owned = true;
                    if (owned) js("rlProSync(true)");
                    else if (tell) js("rlProResult(false,'No purchase found on this Google account.')");
                    else js("rlProSync(false)");
                });
    }

    /** True when this purchase unlocks Pro. Acknowledges it if needed (Play refunds unacknowledged purchases). */
    private boolean handle(Purchase pu) {
        if (!pu.getProducts().contains(PRODUCT_ID)) return false;
        if (pu.getPurchaseState() != Purchase.PurchaseState.PURCHASED) return false;
        if (!pu.isAcknowledged()) {
            client.acknowledgePurchase(
                    AcknowledgePurchaseParams.newBuilder().setPurchaseToken(pu.getPurchaseToken()).build(),
                    r -> { });
        }
        return true;
    }

    @Override
    public void onPurchasesUpdated(BillingResult r, List<Purchase> purchases) {
        int code = r.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase pu : purchases) if (handle(pu)) { js("rlProResult(true)"); return; }
            js("rlProResult(false,'Your purchase is pending. It unlocks when it completes.')");
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            checkOwned(true);
        } else if (code != BillingClient.BillingResponseCode.USER_CANCELED) {
            js("rlProResult(false,'The purchase did not go through.')");
        }
    }

    @JavascriptInterface
    public String price() { return price; }

    @JavascriptInterface
    public void buy() {
        act.runOnUiThread(() -> {
            if (!client.isReady()) { connect(false); js("rlProResult(false,'Connecting to Google Play. Try again in a moment.')"); return; }
            if (details == null) { loadDetails(); js("rlProResult(false,'The unlock is not available yet. Try again in a moment.')"); return; }
            BillingFlowParams f = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(Collections.singletonList(
                            BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details).build()))
                    .build();
            client.launchBillingFlow(act, f);
        });
    }

    @JavascriptInterface
    public void restore() {
        act.runOnUiThread(() -> {
            if (!client.isReady()) { connect(false); js("rlProResult(false,'Connecting to Google Play. Try again in a moment.')"); return; }
            checkOwned(true);
        });
    }

    public void close() { try { client.endConnection(); } catch (Exception ignored) { } }

    private void js(final String code) {
        web.post(() -> web.evaluateJavascript("try{" + code + "}catch(e){}", null));
    }
}
