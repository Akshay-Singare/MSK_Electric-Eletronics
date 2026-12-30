package com.example.MSK_Electric_Electronics.service;

import com.example.MSK_Electric_Electronics.dto.CustomerDto;
import com.example.MSK_Electric_Electronics.dto.CustomerRequest;
import com.example.MSK_Electric_Electronics.dto.PageResponse;
import com.example.MSK_Electric_Electronics.entity.Customer;
import com.example.MSK_Electric_Electronics.exception.BadRequestException;
import com.example.MSK_Electric_Electronics.exception.ResourceNotFoundException;
import com.example.MSK_Electric_Electronics.mapper.CustomerMapper;
import com.example.MSK_Electric_Electronics.repository.CustomerRepository;
import com.example.MSK_Electric_Electronics.repository.SaleRepository;
import com.example.MSK_Electric_Electronics.util.PageUtils;
import com.example.MSK_Electric_Electronics.util.StringUtils;
import com.example.MSK_Electric_Electronics.validator.CustomerValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;
    private final CustomerMapper customerMapper;
    private final CustomerValidator customerValidator;

    @Transactional(readOnly = true)
    public List<CustomerDto> getAllCustomers(String query, boolean pendingOnly) {
        String normalized = StringUtils.trimToNull(query);
        List<Customer> customers = normalized == null
                ? customerRepository.findAllByOrderByNameAsc()
                : customerRepository.search(normalized);
        return customers.stream()
                .map(this::buildDto)
                .filter(dto -> !pendingOnly || dto.pendingBalance().signum() > 0)
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<CustomerDto> getCustomersPaged(String query, boolean pendingOnly, int page, int size) {
        Page<Customer> pageData = customerRepository.searchPaged(
                StringUtils.trimToNull(query),
                pendingOnly,
                PageUtils.of(page, size)
        );
        return PageResponse.from(pageData, pageData.getContent().stream().map(this::buildDto).toList());
    }

    @Transactional(readOnly = true)
    public Optional<CustomerDto> findByMobile(String rawMobile) {
        String normalized = StringUtils.normalizeDigits(rawMobile);
        if (normalized.isEmpty()) {
            return Optional.empty();
        }
        return customerRepository.findFirstByMobile(normalized).map(this::buildDto);
    }

    @Transactional
    public CustomerDto createCustomer(CustomerRequest request) {
        customerValidator.validate(request);
        String mobile = StringUtils.normalizeDigits(request.mobile());

        customerRepository.findFirstByMobile(mobile).ifPresent(existing -> {
            throw new BadRequestException(
                    "हा मोबाईल नंबर आधीच '" + existing.getName() + "' या ग्राहकासाठी सेव्ह आहे."
            );
        });

        Customer customer = Customer.builder()
                .name(request.name().trim())
                .mobile(mobile)
                .address(StringUtils.trimToNull(request.address()))
                .notes(StringUtils.trimToNull(request.notes()))
                .build();

        return buildDto(customerRepository.save(customer));
    }

    @Transactional
    public CustomerDto updateCustomer(Long id, CustomerRequest request) {
        customerValidator.validate(request);
        Customer customer = findCustomer(id);
        String mobile = StringUtils.normalizeDigits(request.mobile());

        customerRepository.findFirstByMobile(mobile)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new BadRequestException(
                            "हा मोबाईल नंबर आधीच '" + existing.getName() + "' या ग्राहकासाठी सेव्ह आहे."
                    );
                });

        customer.setName(request.name().trim());
        customer.setMobile(mobile);
        customer.setAddress(StringUtils.trimToNull(request.address()));
        customer.setNotes(StringUtils.trimToNull(request.notes()));
        return buildDto(customerRepository.save(customer));
    }

    @Transactional
    public Customer resolveOrCreateCustomer(
            Long customerId,
            String name,
            String mobile,
            String address,
            boolean updateExistingDetails
    ) {
        if (customerId != null) {
            Customer existing = findCustomer(customerId);
            if (updateExistingDetails) {
                String normalizedName = StringUtils.trimToNull(name);
                if (normalizedName != null) {
                    existing.setName(normalizedName);
                }
                existing.setAddress(StringUtils.trimToNull(address));
                return customerRepository.save(existing);
            }
            return existing;
        }
        customerValidator.validateNameAndMobile(name, mobile);
        String normalizedName = name.trim();
        String normalizedMobile = StringUtils.normalizeDigits(mobile);
        String normalizedAddress = StringUtils.trimToNull(address);

        return customerRepository.findFirstByMobile(normalizedMobile)
                .map(existing -> {
                    if (updateExistingDetails) {
                        existing.setName(normalizedName);
                        existing.setAddress(normalizedAddress);
                        return customerRepository.save(existing);
                    }
                    if (normalizedAddress != null && existing.getAddress() == null) {
                        existing.setAddress(normalizedAddress);
                        return customerRepository.save(existing);
                    }
                    return existing;
                })
                .orElseGet(() -> customerRepository.save(
                        Customer.builder()
                                .name(normalizedName)
                                .mobile(normalizedMobile)
                                .address(normalizedAddress)
                                .build()
                ));
    }

    public Customer findCustomer(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + id));
    }

    private CustomerDto buildDto(Customer customer) {
        long bills = saleRepository.countByCustomerId(customer.getId());
        BigDecimal total = saleRepository.sumTotalByCustomerId(customer.getId());
        BigDecimal pending = saleRepository.sumPendingByCustomerId(customer.getId());
        return customerMapper.toDto(customer, bills, total, pending);
    }
}
