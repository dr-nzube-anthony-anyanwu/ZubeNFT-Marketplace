import { Button, Flex, Heading } from "@chakra-ui/react";
import { getSigner } from "../utils/wallet";

export default function Navbar() {
  const connect = async () => {
    await getSigner();
  };

  return (
    <Flex justify="space-between" mb={6}>
      <Heading>ZubeNFT</Heading>
      <Button onClick={connect}>Connect Wallet</Button>
    </Flex>
  );
}