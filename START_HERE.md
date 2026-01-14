# 🚀 BEFORE YOU START THE BACKEND & FRONTEND

## What We've Done ✅

```
✅ Tailwind CSS installed and configured
✅ All 5 frontend components created with Tailwind styling
✅ Secure backend API server created (Express + Multer)
✅ Pinata integration moved to backend (keys protected)
✅ MetaMask wallet connection implemented
✅ Mint, List, Marketplace, NFTCard components completed
```

## What You Need to Provide 📝

### 1. Your Contract Addresses
Go to Remix, find your deployed contracts on Sepolia testnet:

```
VITE_NFT_ADDRESS = ?          (copy from Remix after deploying ZubeNFT.sol)
VITE_MARKETPLACE_ADDRESS = ?  (copy from Remix after deploying ZubeMarketplace.sol)
```

**Then update this file:**
```
frontend/.env.local
```

Add these lines:
```env
VITE_NFT_ADDRESS=0x<your_actual_nft_address>
VITE_MARKETPLACE_ADDRESS=0x<your_actual_marketplace_address>
```

## How to Start 🎮

### Terminal 1 - Backend
```powershell
cd c:\Users\User\Desktop\zubenft\backend
npm start
```

**Expected output:**
```
🚀 Backend running on http://localhost:3001
✅ CORS enabled for frontend
📌 Pinata integration active
```

### Terminal 2 - Frontend
```powershell
cd c:\Users\User\Desktop\zubenft\frontend
npm run dev
```

**Expected output:**
```
VITE v7.3.1 ready in XXX ms
➜  Local:   http://localhost:5173/
```

## Then Test 🧪

1. Open **http://localhost:5173** in your browser
2. Click **"Connect MetaMask"**
3. Approve in MetaMask
4. Go to **Mint** tab
5. Upload an image, fill in name & description
6. Click **"Mint NFT"**
7. Watch the transaction complete
8. Go to **List** tab
9. Enter token ID & price, click **"List NFT"**
10. Switch to a different MetaMask account
11. Go to **Marketplace** tab
12. Click **"Buy Now"**

## Current Setup

```
Backend:
  - Express server on :3001
  - /api/health endpoint
  - /api/upload endpoint (secured with env vars)
  - Pinata API keys protected in .env file

Frontend:
  - React + Vite on :5173
  - Tailwind CSS styling
  - MetaMask connection
  - Calls backend for uploads
  - Blockchain calls via ethers.js
```

## Troubleshooting

**"Cannot find module"**
- Run `npm install` in both frontend and backend folders

**"VITE_NFT_ADDRESS is undefined"**
- Add your contract addresses to `frontend/.env.local`

**"Failed to connect MetaMask"**
- Make sure you're on Ethereum Sepolia testnet
- Make sure MetaMask is installed

**"Upload failed"**
- Backend must be running on :3001
- Check backend logs for errors

---

**READY?** See `/IMPLEMENTATION.md` for full documentation of what was built.
