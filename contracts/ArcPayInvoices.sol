// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IERC20 {
    function transferFrom(address from, address to, uint256 value) external returns (bool);
}

/// @title ArcPay invoice payments. Holds no funds.
contract ArcPayInvoices {
    IERC20 public immutable usdc;
    mapping(bytes32 => bool) public paid;

    event InvoicePaid(bytes32 indexed id, address indexed payer, address indexed recipient, uint256 amount);

    constructor(address token) {
        usdc = IERC20(token);
    }

    function key(bytes32 id, address recipient, uint256 amount) public pure returns (bytes32) {
        return keccak256(abi.encode(id, recipient, amount));
    }

    function pay(bytes32 id, address recipient, uint256 amount) external {
        require(recipient != address(0) && amount > 0, "bad invoice");
        bytes32 k = key(id, recipient, amount);
        require(!paid[k], "already paid");
        paid[k] = true;
        require(usdc.transferFrom(msg.sender, recipient, amount), "transfer failed");
        emit InvoicePaid(id, msg.sender, recipient, amount);
    }
}
