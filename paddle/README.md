# WeberPilot payments (Paddle)

The page works without this: the order form then sends requests by WhatsApp or email. Run the script from the main folder of this repo.

## 1. Test payments with Paddle (no real money)

1. Create a Paddle **sandbox** account.
2. In the sandbox, open **Checkout > Checkout settings** and set the default payment link to `https://webersol.com/weberpilot/`.
3. In **Authentication**, create an API key that can read and write products and prices, and a client-side token.
4. On your computer, in this repo (Node 18 or newer):

   ```
   PADDLE_API_KEY=your_key PADDLE_CLIENT_TOKEN=your_token node paddle/paddle-setup.mjs
   ```

   On Windows PowerShell:

   ```
   $env:PADDLE_API_KEY="your_key"; $env:PADDLE_CLIENT_TOKEN="your_token"; node paddle/paddle-setup.mjs
   ```

5. Build and upload the site again (`public/weberpilot/paddle-config.js` is new). The button changes to **Continue to payment**.
6. Pay with the test card `4242 4242 4242 4242`, any future date, code `100`.

The API key is secret. Keep it off the website, out of chats and out of Git. Only the client-side token goes online.

## 2. Go live

1. Put Terms, Privacy and Refund pages on the site, then add their links in the `LEGAL` line of `public/weberpilot/index.html`.
2. Send Paddle the question below and wait for their answer.
3. Submit webersol.com under **Website approval**, and set the live default payment link.
4. Run the script again with your **live** key and token, then build and upload the site again.

### Question to send Paddle first

> Hello, I run Webersol. We are launching WeberPilot, a subscription dashboard (SaaS) at webersol.com/weberpilot.
> It connects to the customer's own mailbox. It finds public business contacts in areas they choose, drafts first emails and follow-ups, reads replies and drafts answers. The customer approves emails before they are sent. Sending is limited to 30 to 100 emails a month, to 5 to 20 new businesses.
> Does this fit your Acceptable Use Policy? If any feature is a problem, please tell us which one.

## The launch price

$50, $100 and $200 run until the end of 31 January 2027, Pakistan time. The page and the packages section change to $99, $199 and $399 by themselves.

**On 1 February run `paddle-setup.mjs` again** with the live key, then build and upload the site again. It closes the launch prices in Paddle, so nobody can buy them any more. People who already pay keep their price. Also change `$50` to `$99` in the two description lines at the top of `public/weberpilot/index.html` (they are what Google and WhatsApp show).

## The Christmas and New Year offer: 6 months upfront

$240, $480 and $960, 20% off the launch prices, with Tawlki for 6 months and one promo video. It is **one payment that does not renew**. The page shows it until the end of 31 January and then brings back Yearly, which is hidden until then because the 6-month offer is the better deal.

- Link for the reel and your bio: `webersol.com/weberpilot/?pay=6` opens the page with the 6-month prices.
- When someone pays, open the business in the Admin app and press **Record 6 months upfront**. It marks the payment, moves the next bill 6 months ahead, switches Tawlki on until then (Basic too) and reminds you of the promo video.

## Changing prices

Change `lib/weberpilot.json`, run the script again, then build and upload the site. Change the plan in the Admin app too. People who already pay stay on their old price.
