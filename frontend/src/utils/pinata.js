import axios from "axios";

const PINATA_URL = "https://api.pinata.cloud/pinning";

export const uploadToPinata = async (file, metadata) => {
  // Upload image
  const formData = new FormData();
  formData.append("file", file);

  const imageRes = await axios.post(
    `${PINATA_URL}/pinFileToIPFS`,
    formData,
    {
      headers: {
        pinata_api_key: import.meta.env.VITE_PINATA_API_KEY,
        pinata_secret_api_key: import.meta.env.VITE_PINATA_SECRET,
      },
    }
  );

  const imageHash = imageRes.data.IpfsHash;

  // Upload metadata
  const metaRes = await axios.post(
    `${PINATA_URL}/pinJSONToIPFS`,
    {
      ...metadata,
      image: `ipfs://${imageHash}`,
    },
    {
      headers: {
        pinata_api_key: import.meta.env.VITE_PINATA_API_KEY,
        pinata_secret_api_key: import.meta.env.VITE_PINATA_SECRET,
      },
    }
  );

  return `ipfs://${metaRes.data.IpfsHash}`;
};