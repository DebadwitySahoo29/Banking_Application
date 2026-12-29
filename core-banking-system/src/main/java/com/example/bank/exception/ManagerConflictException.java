package com.example.bank.exception;

public class ManagerConflictException extends RuntimeException {
    public ManagerConflictException(String message) {
        super(message);
    }
}