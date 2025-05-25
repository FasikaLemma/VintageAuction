package com.auction.labProject.service;

import com.auction.labProject.entity.Transaction;
import com.auction.labProject.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public Optional<Transaction> getTransactionById(Long id) {
        return transactionRepository.findById(id);
    }

    public Optional<Transaction> getTransactionByTxRef(String txRef) {
        return transactionRepository.findByTxRef(txRef);
    }

    public Transaction saveTransaction(Transaction transaction) {
        return transactionRepository.save(transaction);
    }

    public void deleteTransaction(Long id) {
        transactionRepository.deleteById(id);
    }

    public Optional<Transaction> updateTransaction(Long id, Transaction updatedTransaction) {
        return transactionRepository.findById(id).map(existingTransaction -> {
            existingTransaction.setTxRef(updatedTransaction.getTxRef());
            existingTransaction.setAmount(updatedTransaction.getAmount());
            existingTransaction.setEmail(updatedTransaction.getEmail());
            existingTransaction.setCurrency(updatedTransaction.getCurrency());
            existingTransaction.setCreatedAt(updatedTransaction.getCreatedAt());
            existingTransaction.setUser(updatedTransaction.getUser());
            existingTransaction.setAuction(updatedTransaction.getAuction());
            return transactionRepository.save(existingTransaction);
        });
    }
}
