package com.example.bank.exception;

public class AccountDeactivatedException extends RuntimeException {
    public AccountDeactivatedException(String message) { super(message); }
}