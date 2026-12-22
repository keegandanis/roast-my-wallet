# Roast My Wallet

Live: https://roast-my-wallet-blush.vercel.app

Paste a Solana address, get roasted, download the card.

## Run it
1. `npm install`
2. `create .env.local` and add your Helius key
3. `npm run dev`, then open http://localhost:3000

## How PnL is estimated
Average cost, SOL trades only, from up to 1,000 recent transactions. Fees and rent are partly included. Token-to-token and stablecoin trades, and tokens bought before the fetched history, are left out.

## Put it on GitHub
Create an empty repo, then:

    git init
    git add .
    git commit -m "Roast My Wallet"
    git branch -M main
    git remote add origin https://github.com/YOUR_NAME/roast-my-wallet.git
    git push -u origin main
