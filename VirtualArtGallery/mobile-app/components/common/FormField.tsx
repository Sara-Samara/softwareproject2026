import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, FONT_SIZES } from '@/utils/constants';

interface FormFieldProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  secureToggle?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label, error, hint, leftIcon, secureToggle, style, ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isSecure = secureToggle && !showPassword;

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}{props.required && <Text style={styles.required}> *</Text>}</Text>}

      <View style={[styles.inputWrapper, error && styles.inputWrapperError]}>
        {leftIcon && (
          <Ionicons name={leftIcon} size={18} color={COLORS.stone[400]} style={styles.leftIcon} />
        )}
        <TextInput
          {...props}
          secureTextEntry={isSecure}
          placeholderTextColor={COLORS.stone[500]}
          style={[styles.input, leftIcon && styles.inputWithLeft, secureToggle && styles.inputWithRight, style]}
        />
        {secureToggle && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={COLORS.stone[400]}
            />
          </TouchableOpacity>
        )}
      </View>

      {error && (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle-outline" size={13} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      {hint && !error && <Text style={styles.hint}>{hint}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontSize: FONT_SIZES.sm, fontWeight: '600', color: COLORS.stone[200] },
  required: { color: COLORS.gallery[400] },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  inputWrapperError: { borderColor: COLORS.error },
  leftIcon: { marginLeft: 14 },
  input: {
    flex: 1,
    paddingVertical: 13,
    paddingHorizontal: 14,
    fontSize: FONT_SIZES.md,
    color: '#fff',
  },
  inputWithLeft: { paddingLeft: 8 },
  inputWithRight: { paddingRight: 8 },
  eyeBtn: { padding: 14 },
  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  errorText: { fontSize: FONT_SIZES.xs, color: COLORS.error, flex: 1 },
  hint: { fontSize: FONT_SIZES.xs, color: COLORS.stone[500] },
});

export default FormField;
