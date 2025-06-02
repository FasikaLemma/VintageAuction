package com.auction.labProject.controller;

import com.auction.labProject.dto.ApiResponse;
import com.auction.labProject.dto.ReceiptResponse;
import com.auction.labProject.dto.TransactionDTO;
import com.auction.labProject.repository.TransactionRepository;
import com.auction.labProject.service.ChapaPaymentService;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/payment")
public class PaymentController {

    @Autowired
    private ChapaPaymentService paymentService;
    @Autowired
    private TransactionRepository transactionRepository;

    @PostMapping("/initialize")
    public ResponseEntity<?> initialize(@RequestBody TransactionDTO dto) {
        try {
            String checkoutUrl = paymentService.initializePayment(dto);
            return ResponseEntity.ok(Map.of(
                    "status", "success",
                    "checkout_url", checkoutUrl
            ));
        } catch (IOException e) {
            // Attempt to parse Chapa error message if it's JSON
            String errorMsg = e.getMessage();
            String cleanedMessage = errorMsg;

            if (errorMsg.contains("{") && errorMsg.contains("}")) {
                try {
                    JSONObject errorJson = new JSONObject(errorMsg.substring(errorMsg.indexOf("{")));
                    if (errorJson.has("message")) {
                        cleanedMessage = errorJson.get("message").toString();
                    }
                } catch (Exception parseEx) {
                    // Leave cleanedMessage as the original error message
                }
            }

            return ResponseEntity.badRequest().body(new ApiResponse("error", cleanedMessage, null));
        }
    }


    @PostMapping("/callback")
    public ResponseEntity<ApiResponse<String>> paymentCallback(@RequestBody Map<String, Object> payload) throws IOException {
        String txRef = (String) payload.get("tx_ref");
        String status = (String) payload.get("status");

        if (txRef == null || status == null) {
            // Throw exception to be handled globally
            throw new IllegalArgumentException("Invalid data received");
        }

        if ("success".equalsIgnoreCase(status)) {
            paymentService.verifyAndProcessTransaction(txRef);
            return ResponseEntity.ok(new ApiResponse<>("success", "Payment successful, auctions updated", null));
        } else {
            return ResponseEntity.ok(new ApiResponse<>("error", "Payment failed", null));
        }
    }

    @GetMapping("/verify")
    public ResponseEntity<ApiResponse<String>> verifyTransaction(@RequestParam("tx_ref") String txRef) {
        if (txRef == null || txRef.isBlank()) {
            throw new IllegalArgumentException("tx_ref is required");
        }

        try {
            paymentService.verifyAndProcessTransaction(txRef);
            return ResponseEntity.ok(new ApiResponse<>("success", "Transaction verified and processed", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new ApiResponse<>("error", e.getMessage(), null));
        }
    }

    @GetMapping("/receipt")
    public ResponseEntity<?> getReceipt(@RequestParam("tx_ref") String txRef) {
        ReceiptResponse receipt = transactionRepository.getReceiptDetailsByTxRef(txRef);
        if (receipt == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("status", "error", "message", "Transaction not found"));
        }
        return ResponseEntity.ok(Map.of("status", "success", "transaction_details", receipt));
    }


}
