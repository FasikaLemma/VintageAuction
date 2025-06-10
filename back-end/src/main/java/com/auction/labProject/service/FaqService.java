package com.auction.labProject.service;

import com.auction.labProject.entity.Faq;
import com.auction.labProject.repository.FaqRepository;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import java.util.List;

@Service
public class FaqService {
    private final FaqRepository faqRepository;

    public FaqService(FaqRepository faqRepository) {
        this.faqRepository = faqRepository;
    }

    @Cacheable(value = "faqs")
    public List<Faq> getAllFaqs() {
        return faqRepository.findAll();
    }

    @CacheEvict(value = "faqs", allEntries = true)
    public Faq saveFaq(Faq faq) {
        return faqRepository.save(faq);
    }

    @CacheEvict(value = "faqs", allEntries = true)
    public Faq updateFaq(Integer id, Faq updatedFaq) {
        return faqRepository.findById(id).map(existingFaq -> {
            existingFaq.setQuestion(updatedFaq.getQuestion());
            existingFaq.setAnswer(updatedFaq.getAnswer());
            return faqRepository.save(existingFaq);
        }).orElseThrow(() -> new RuntimeException("Faq not found with id " + id));
    }

    @CacheEvict(value = "faqs", allEntries = true)
    public void deleteFaq(Integer id) {
        if (!faqRepository.existsById(id)) {
            throw new RuntimeException("Faq not found with id " + id);
        }
        faqRepository.deleteById(id);
    }
}
