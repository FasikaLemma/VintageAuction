package com.auction.labProject.controller;

import com.auction.labProject.dto.ApiResponse;
import com.auction.labProject.entity.Faq;
import com.auction.labProject.service.FaqService;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Collections;


import java.util.List;
import java.util.NoSuchElementException;

@RestController
@RequestMapping(value = "/api/faqs", produces = MediaType.APPLICATION_JSON_VALUE)
public class FaqController {
    private final FaqService faqService;

    public FaqController(FaqService faqService) {
        this.faqService = faqService;
    }

    @GetMapping
    public List<Faq> getAllFaqs() {
        return faqService.getAllFaqs();
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public Faq createFaq(@RequestBody Faq faq) {
        return faqService.saveFaq(faq);
    }

    @PatchMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public Faq updateFaq(@PathVariable Integer id, @RequestBody Faq updatedFaq) {
        return faqService.updateFaq(id, updatedFaq);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFaq(@PathVariable Integer id) {
        try {
            faqService.deleteFaq(id);
            return ResponseEntity.ok(new ApiResponse<>("success", "Deleted successfully", null));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(new ApiResponse<>("error", e.getMessage(), null));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ApiResponse<>("error", "Failed to delete FAQ", null));
        }
    }


}
