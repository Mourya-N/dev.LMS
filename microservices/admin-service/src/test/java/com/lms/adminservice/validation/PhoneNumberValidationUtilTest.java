package com.lms.adminservice.validation;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PhoneNumberValidationUtilTest {

    @Test
    void acceptsValidIndianNumber() {
        assertTrue(PhoneNumberValidationUtil.isValid("+919876543210"));
    }

    @Test
    void rejectsIndianNumberWithoutPlusPrefix() {
        assertFalse(PhoneNumberValidationUtil.isValid("91897087722"));
    }

    @Test
    void rejectsIndianNumberWithWrongLengthAfterCountryCode() {
        assertFalse(PhoneNumberValidationUtil.isValid("+91897087722"));
    }
}
