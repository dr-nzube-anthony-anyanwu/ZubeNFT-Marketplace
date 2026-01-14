// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";

contract ZubeNFT is ERC721URIStorage {
    uint256 public tokenCounter;

    constructor() ERC721("ZubeNFT", "ZUBE") {
        tokenCounter = 0;
    }

    function mint(string memory tokenURI) external {
        uint256 tokenId = tokenCounter;
        _safeMint(msg.sender, tokenId);
        _setTokenURI(tokenId, tokenURI);
        tokenCounter++;
    }
}