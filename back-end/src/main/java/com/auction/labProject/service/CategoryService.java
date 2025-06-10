package com.auction.labProject.service;

import com.auction.labProject.dto.CategoryDTO;
import com.auction.labProject.entity.Category;
import com.auction.labProject.entity.User;
import com.auction.labProject.entity.enums.Role;
import com.auction.labProject.repository.CategoryRepository;
import com.auction.labProject.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    // Convert entity to DTO
    private CategoryDTO convertToDTO(Category category) {
        CategoryDTO dto = new CategoryDTO();
        dto.setId(category.getId());
        dto.setName(category.getName());
        return dto;
    }

    // Convert DTO to entity
    private Category convertToEntity(CategoryDTO dto) {
        Category category = new Category();
        category.setId(dto.getId());
        category.setName(dto.getName());
        return category;
    }

    @Cacheable("categories")
    public List<CategoryDTO> getAllCategories() {
        return categoryRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "categories", allEntries = true)
    public CategoryDTO createCategory(CategoryDTO categoryDTO) {
        Category category = convertToEntity(categoryDTO);
        Category savedCategory = categoryRepository.save(category);

        String message = savedCategory.getName() + " is added to categories";
        notifyAdmins("Category Created", message);

        return convertToDTO(savedCategory);
    }

    @CacheEvict(value = "categories", allEntries = true)
    public void deleteCategory(Integer id) {
        Optional<Category> optionalCategory = categoryRepository.findById(id);
        if (optionalCategory.isEmpty()) {
            throw new RuntimeException("Category not found with id " + id);
        }

        Category category = optionalCategory.get();

        // Check if any auctions are associated with this category
        if (category.getAuctions() != null && !category.getAuctions().isEmpty()) {
            throw new RuntimeException("Cannot delete category '" + category.getName() + "' because it is assigned to one or more auctions.");
        }

        categoryRepository.deleteById(id);

        String message = category.getName() + " is deleted from categories";
        notifyAdmins("Category Deleted", message);
    }

    private void notifyAdmins(String title, String message) {
        List<User> admins = userRepository.findByRole(Role.ADMIN);
        for (User admin : admins) {
            notificationService.createNotification(admin.getId(), title, message, null);
        }
    }
}
