import { ethers } from "ethers";

// Timeout helper to prevent hanging
const timeoutPromise = (promise, ms, timeoutMessage) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error(timeoutMessage)), ms)
    )
  ]);
};

export const getProvider = () => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  return new ethers.BrowserProvider(window.ethereum);
};

export const getSigner = async () => {
  const provider = getProvider();
  
  // Add timeout to prevent hanging (20 seconds - allows time for user interaction)
  try {
    await timeoutPromise(
      provider.send("eth_requestAccounts", []),
      20000,
      "MetaMask request timed out. Please check if MetaMask popup appeared."
    );
  } catch (error) {
    if (error.message.includes("timed out")) {
      throw new Error("Request timeout - MetaMask not responding. Please ensure MetaMask is open and try again.");
    }
    throw error;
  }
  
  return provider.getSigner();
};