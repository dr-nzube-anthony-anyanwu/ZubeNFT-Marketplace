// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";

contract ZubeMarketplace {

    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price;
        bool active;
    }

    IERC721 public nft;

    // tokenId => Listing
    mapping(uint256 => Listing) public listings;

    // seller => has active listing
    mapping(address => bool) public hasActiveListing;

    // Active listings tracking
    uint256[] private activeListings;
    mapping(uint256 => uint256) private listingIndex;

    /* ========== EVENTS ========== */

    event NFTListed(
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price
    );

    event NFTSold(
        uint256 indexed tokenId,
        address indexed seller,
        address indexed buyer,
        uint256 price
    );

    event NFTDelisted(
        uint256 indexed tokenId,
        address indexed seller
    );

    constructor(address nftAddress) {
        nft = IERC721(nftAddress);
    }

    /* ========== CORE FUNCTIONS ========== */

    function listNFT(uint256 tokenId, uint256 price) external {
        require(price > 0, "Price must be > 0");
        require(!hasActiveListing[msg.sender], "Only one active listing allowed");
        require(nft.ownerOf(tokenId) == msg.sender, "Not NFT owner");
        require(!listings[tokenId].active, "Already listed");

        listings[tokenId] = Listing({
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            active: true
        });

        listingIndex[tokenId] = activeListings.length;
        activeListings.push(tokenId);

        hasActiveListing[msg.sender] = true;

        emit NFTListed(tokenId, msg.sender, price);
    }

    function buyNFT(uint256 tokenId) external payable {
        Listing storage listing = listings[tokenId];

        require(listing.active, "Not listed");
        require(msg.value == listing.price, "Incorrect ETH sent");

        // Update state BEFORE external calls
        _removeListing(tokenId);
        hasActiveListing[listing.seller] = false;

        // Transfer ETH safely
        (bool success, ) = listing.seller.call{value: msg.value}("");
        require(success, "ETH transfer failed");

        nft.safeTransferFrom(listing.seller, msg.sender, tokenId);

        emit NFTSold(
            tokenId,
            listing.seller,
            msg.sender,
            listing.price
        );
    }

    function delistNFT(uint256 tokenId) external {
        Listing storage listing = listings[tokenId];

        require(listing.active, "Not active");
        require(listing.seller == msg.sender, "Not seller");

        _removeListing(tokenId);
        hasActiveListing[msg.sender] = false;

        emit NFTDelisted(tokenId, msg.sender);
    }

    /* ========== INTERNAL HELPERS ========== */

    function _removeListing(uint256 tokenId) internal {
        uint256 index = listingIndex[tokenId];
        uint256 lastTokenId = activeListings[activeListings.length - 1];

        // Swap & pop
        activeListings[index] = lastTokenId;
        listingIndex[lastTokenId] = index;

        activeListings.pop();
        delete listingIndex[tokenId];

        listings[tokenId].active = false;
    }

    /* ========== VIEW FUNCTIONS ========== */

    function getActiveListings() external view returns (Listing[] memory) {
        uint256 length = activeListings.length;
        Listing[] memory result = new Listing[](length);

        for (uint256 i = 0; i < length; i++) {
            result[i] = listings[activeListings[i]];
        }

        return result;
    }

    function getActiveListingCount() external view returns (uint256) {
        return activeListings.length;
    }
}