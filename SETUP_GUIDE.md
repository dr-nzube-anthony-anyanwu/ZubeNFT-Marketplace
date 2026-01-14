# 🚀 ZubeNFT - Complete Setup & Deployment Guide

## Phase 1: Smart Contract Deployment (Remix)

### Step 1: Deploy ZubeNFT Contract

1. Open [https://remix.ethereum.org](https://remix.ethereum.org)

2. Create new file: `ZubeNFT.sol`

3. Paste your ZubeNFT contract code:
```solidity
// Your ZubeNFT.sol from /contracts/ZubeNFT.sol
```

4. In Remix:
   - Left sidebar → Solidity Compiler
   - Select compiler version: `0.8.20`
   - Click "Compile ZubeNFT.sol"
   - No errors should appear ✅

5. Deploy:
   - Left sidebar → Deploy & Run Transactions
   - Environment: `Injected Provider (MetaMask)`
   - Make sure MetaMask is on **Sepolia testnet**
   - Contract: `ZubeNFT`
   - Click "Deploy"
   - Approve in MetaMask

6. After deployment:
   - Copy the contract address
   - **SAVE THIS** → `VITE_NFT_ADDRESS`
   - Example: `0x1234567890abcdef1234567890abcdef12345678`

### Step 2: Deploy ZubeMarketplace Contract

1. Create new file: `ZubeMarketplace.sol`

2. Paste your ZubeMarketplace contract code

3. Compile (same as above)

4. Deploy:
   - Contract: `ZubeMarketplace`
   - Constructor parameter: `NFT_ADDRESS` (from Step 1)
   - Click "Deploy"
   - Approve in MetaMask

5. After deployment:
   - Copy the contract address
   - **SAVE THIS** → `VITE_MARKETPLACE_ADDRESS`

## Phase 2: Pinata Setup (IPFS)

### Step 1: Create Pinata Account

1. Go to [https://pinata.cloud](https://pinata.cloud)
2. Sign up with email
3. Verify email

### Step 2: Generate API Keys

1. Click your profile (top right)
2. API Keys → "New Key"
3. Name: "ZubeNFT"
4. Permissions: Check only "pinning"
5. Click "Generate"
6. Copy both:
   - **API Key** → `VITE_PINATA_API_KEY`
   - **Secret Key** → `VITE_PINATA_SECRET`

## Phase 3: Frontend Setup

### Step 1: Create .env.local

Navigate to `frontend/` and create `.env.local`:

```env
# Pinata IPFS Credentials
VITE_PINATA_API_KEY=YOUR_PINATA_API_KEY
VITE_PINATA_SECRET=YOUR_PINATA_SECRET_KEY

# Smart Contract Addresses (Sepolia)
VITE_NFT_ADDRESS=0x...
VITE_MARKETPLACE_ADDRESS=0x...
```

**Replace with YOUR actual values from Phases 1 & 2**

### Step 2: Verify Dependencies

```bash
cd frontend
npm install
```

Should show: `up to date, audited 363 packages` ✅

### Step 3: Run Locally

```bash
npm run dev
```

Output:
```
  VITE v7.2.4  ready in 123 ms

  ➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173` in your browser

## Phase 4: Testing Workflow

### 1. Connect MetaMask
- [ ] Click "Connect MetaMask" button
- [ ] Select your wallet
- [ ] Approve connection
- [ ] Check: Should see your address like `0x1234...5678`

### 2. Get Sepolia ETH
If you don't have Sepolia ETH:
1. Go to [https://sepolia.dev/](https://sepolia.dev/)
2. Choose a faucet (e.g., QuickNode)
3. Paste your wallet address
4. Request 0.5 ETH
5. Wait for confirmation

### 3. Mint an NFT
- [ ] Click "Mint" tab
- [ ] Select an image from your computer
- [ ] Enter Name: `My First NFT`
- [ ] Enter Description: `A test NFT`
- [ ] Click "Mint NFT"
- [ ] Approve MetaMask transaction
- [ ] Wait for confirmation
- [ ] Should see success message ✅

### 4. List the NFT
- [ ] Click "List" tab
- [ ] Token ID: `0` (first NFT minted)
- [ ] Price: `0.1` (ETH)
- [ ] Click "List NFT"
- [ ] Approve NFT transfer in MetaMask (first tx)
- [ ] Approve listing in MetaMask (second tx)
- [ ] Wait for confirmation ✅

### 5. Buy the NFT
- [ ] Create second wallet in MetaMask (or use different account)
- [ ] Send that wallet some Sepolia ETH
- [ ] Connect with that wallet
- [ ] Click "Marketplace" tab
- [ ] Find your listed NFT
- [ ] Click "Buy Now"
- [ ] Approve payment in MetaMask
- [ ] Wait for confirmation ✅
- [ ] Switch back to first wallet
- [ ] Verify NFT is gone from your ownership

## Phase 5: Production Deployment

### Option 1: Vercel (Recommended)

```bash
npm install -g vercel
cd frontend
vercel
```

Follow prompts:
- Link to existing project? No
- Project name: `zubenft`
- Framework: Vite
- Root directory: `./`

Then:
```bash
vercel env add VITE_PINATA_API_KEY
vercel env add VITE_PINATA_SECRET
vercel env add VITE_NFT_ADDRESS
vercel env add VITE_MARKETPLACE_ADDRESS
```

Deploy with:
```bash
vercel --prod
```

### Option 2: Netlify

1. Build locally:
```bash
npm run build
```

2. Drag `dist/` folder to [Netlify](https://app.netlify.com/)

3. Add environment variables:
   - Site settings → Environment
   - Add your 4 variables from `.env.local`

4. Rebuild & deploy

### Option 3: GitHub Pages

```bash
npm run build
git add dist/
git commit -m "build: production"
git push origin main
```

Then enable GitHub Pages in repo settings.

## 🔍 Troubleshooting

### "Wrong Network"
```
✗ You're not on Sepolia
✓ Fix: Switch MetaMask to Sepolia testnet
```

### "Invalid NFT Address"
```
✗ Contract address is incorrect
✓ Fix: Double-check address from Remix deployment
```

### "Insufficient Funds"
```
✗ Not enough Sepolia ETH for gas
✓ Fix: Get ETH from https://sepolia.dev/
```

### "IPFS Upload Failed"
```
✗ Pinata API keys are wrong
✓ Fix: Verify in .env.local matches Pinata dashboard
```

### "Contract Not Found"
```
✗ Address doesn't exist or wrong network
✓ Fix: Redeploy contract and copy address again
```

## 📊 Verification Checklist

### Contracts
- [ ] ZubeNFT deployed on Sepolia
- [ ] ZubeMarketplace deployed on Sepolia
- [ ] Marketplace initialized with NFT address
- [ ] Both addresses copied

### Environment
- [ ] `.env.local` created in frontend/
- [ ] All 4 variables filled in
- [ ] No secrets in Git/GitHub
- [ ] `.env.local` in `.gitignore`

### Frontend
- [ ] Dependencies installed: `npm install`
- [ ] Dev server running: `npm run dev`
- [ ] Can access `localhost:5173`
- [ ] MetaMask connects successfully

### Features
- [ ] Mint NFT works
- [ ] List NFT works
- [ ] View marketplace works
- [ ] Buy NFT works
- [ ] Images display correctly

### Production
- [ ] Build succeeds: `npm run build`
- [ ] Deployed to hosting
- [ ] Domain accessible
- [ ] Environment vars set on host
- [ ] Can mint/list/buy on live site

## 📚 Key Files Modified

```
frontend/
├── .env.local                    🔑 NEWLY CREATED
├── src/
│   ├── components/
│   │   ├── WalletConnect.jsx     ✨ NEW - Wallet management
│   │   ├── MintNFT.jsx           📝 UPDATED - Image preview, description
│   │   ├── ListNFT.jsx           ✏️ UPDATED - Better error handling
│   │   ├── Marketplace.jsx       🔄 UPDATED - Real-time loading
│   │   └── NFTCard.jsx           🎨 COMPLETELY REDESIGNED
│   ├── config/
│   │   └── contracts.js          ⚙️ UPDATED - Added Sepolia chain ID
│   └── App.jsx                   📱 UPDATED - Tab-based layout
├── index.html                    📄 UPDATED - Better title
└── src/index.css                 🎨 UPDATED - Light theme
```

## 🎯 Next Steps

After deployment:

1. **Test Thoroughly**
   - Try all features
   - Test error cases
   - Check gas costs

2. **Security Audit**
   - Consider professional audit
   - Review contract logic
   - Test edge cases

3. **Optimize**
   - Reduce gas costs
   - Add more features
   - Improve UX

4. **Scale**
   - Deploy to mainnet
   - Add NFT collection features
   - Implement royalties

## 🔗 Quick Links

- **Remix IDE**: https://remix.ethereum.org
- **Sepolia Faucet**: https://sepolia.dev/
- **Pinata**: https://pinata.cloud
- **MetaMask**: https://metamask.io/
- **Etherscan Sepolia**: https://sepolia.etherscan.io/

---

**🎉 You now have a fully functional NFT marketplace!**
