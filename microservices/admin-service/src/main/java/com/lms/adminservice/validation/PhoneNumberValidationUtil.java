package com.lms.adminservice.validation;

import com.google.i18n.phonenumbers.NumberParseException;
import com.google.i18n.phonenumbers.PhoneNumberUtil;
import com.google.i18n.phonenumbers.Phonenumber;

public final class PhoneNumberValidationUtil {
    private static final PhoneNumberUtil PHONE_NUMBER_UTIL = PhoneNumberUtil.getInstance();

    private PhoneNumberValidationUtil() {
    }

    public static boolean isValid(String value) {
        if (value == null || value.isBlank()) {
            return false;
        }

        String input = value.trim();
        if (!input.startsWith("+")) {
            return false;
        }

        try {
            Phonenumber.PhoneNumber parsed = PHONE_NUMBER_UTIL.parse(input, "ZZ");
            if (!PHONE_NUMBER_UTIL.isValidNumber(parsed)) {
                return false;
            }

            String e164 = PHONE_NUMBER_UTIL.format(parsed, PhoneNumberUtil.PhoneNumberFormat.E164);
            if (!input.equals(e164)) {
                return false;
            }

            if (parsed.getCountryCode() == 91) {
                String nationalNumber = String.valueOf(parsed.getNationalNumber());
                return nationalNumber.matches("[6-9]\\d{9}")
                        && PHONE_NUMBER_UTIL.isValidNumberForRegion(parsed, "IN");
            }

            return true;
        } catch (NumberParseException ex) {
            return false;
        }
    }
}
