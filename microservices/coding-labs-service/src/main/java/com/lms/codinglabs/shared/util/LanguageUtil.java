package com.lms.codinglabs.shared.util;

import com.lms.codinglabs.shared.enums.Language;
import java.util.Map;

public class LanguageUtil {

    // Judge0 language IDs
    public static final Map<Language, Integer> JUDGE0_LANGUAGE_IDS = Map.of(
        Language.PYTHON,     71,
        Language.JAVA,       62,
        Language.JAVASCRIPT, 63,
        Language.C,          50,
        Language.CPP,        54,
        Language.SQL,        82,
        Language.GO,         60,
        Language.TYPESCRIPT, 74,
        Language.RUST,       73
    );

    public static int getJudgeLanguageId(Language language) {
        return JUDGE0_LANGUAGE_IDS.getOrDefault(language, 71);
    }

    public static String getFileExtension(Language language) {
        return switch (language) {
            case PYTHON -> "py";
            case JAVA -> "java";
            case JAVASCRIPT -> "js";
            case TYPESCRIPT -> "ts";
            case C -> "c";
            case CPP -> "cpp";
            case GO -> "go";
            case RUST -> "rs";
            case SQL -> "sql";
        };
    }
}
