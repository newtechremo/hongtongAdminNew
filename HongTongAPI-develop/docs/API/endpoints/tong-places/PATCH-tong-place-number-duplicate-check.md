# PATCH /v1/tong-places/tong-place-number-duplicate-check - TongPlace Phone Number Validation

## Overview

Validates whether a phone/fax number is already in use by an existing construction site (TongPlace) in the system. This endpoint prevents duplicate phone number registration and ensures unique contact information for each construction site.

**Key Features:**
- Phone number uniqueness validation across all TongPlaces
- Real-time duplicate checking for form validation
- Simple boolean-style response for UI integration
- No authentication required (public utility endpoint)
- Optimized for responsive form validation workflows

**Business Context:**
- Ensures unique contact numbers for construction sites
- Supports site identification and communication requirements
- Prevents confusion in emergency and business communications
- Maintains data quality across construction site registry
- Integrates with site creation and management workflows

## Technical Specification

**Endpoint:** `PATCH /v1/tong-places/tong-place-number-duplicate-check`  
**Method:** `PATCH`  
**Authentication:** Not required (Health check only)  
**Authorization:** Public endpoint  
**Rate Limiting:** Standard throttling applied  

### Request Headers
```
Content-Type: application/json
```

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `tongPlaceNumber` | string | Yes | Phone/fax number to validate against existing TongPlaces |

### Phone Number Format
- **Korean Format**: Standard Korean phone numbers (e.g., "02-1234-5678", "051-987-6543")
- **Format Flexibility**: Accepts various formatting (with/without dashes)
- **Normalization**: Input standardized before validation

## Response Schema

### Success Response - Number Already Exists (200 OK)
```json
{
  "message": "already used tong place number."
}
```

### Success Response - Number Available (200 OK)
```json
{
  "message": null
}
```

### Error Responses

**400 Bad Request** (Missing Parameter)
```json
{
  "statusCode": 400,
  "message": "tongPlaceNumber is required",
  "error": "Bad Request"
}
```

**400 Bad Request** (Invalid Format)
```json
{
  "statusCode": 400,
  "message": "tongPlaceNumber must be a string",
  "error": "Bad Request"
}
```

**503 Service Unavailable** (System Maintenance)
```json
{
  "statusCode": 503,
  "message": "Service temporarily unavailable",
  "error": "Service Unavailable"
}
```

## Business Logic Flow

### 1. Input Validation & Normalization
- Validate phone number format and required field presence
- Normalize phone number format (standardize spacing, dashes)
- Apply basic format validation for Korean phone numbers

### 2. Duplicate Check Process
- Search existing TongPlaces by exact phone number match
- Use try-catch pattern for found/not found result handling
- Return appropriate message based on search results

### 3. Response Processing
- **Found**: Return "already used tong place number." message
- **Not Found**: Return null message indicating availability
- **Error**: Handle database errors gracefully with appropriate responses

## Database Operations

### Query Pattern
```sql
SELECT tong_place.uuid 
FROM tong_places tong_place
WHERE tong_place.tongPlaceNumber = ?
LIMIT 1
```

### Performance Optimizations
- **Indexed Search**: tongPlaceNumber field indexed for fast lookup
- **Existence Check**: Only verifies existence, no full entity retrieval
- **Query Limit**: Uses LIMIT 1 for efficient existence checking
- **Minimal Network**: Returns minimal response data

## Usage Examples

### Example 1: Check Available Phone Number
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/tong-place-number-duplicate-check" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceNumber": "02-1234-5678"
  }'
```

### Example 2: Check Already Used Number
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/tong-place-number-duplicate-check" \
  -H "Content-Type: application/json" \
  -d '{
    "tongPlaceNumber": "051-987-6543"
  }'
```

### Example 3: Form Validation Integration
```javascript
async function validateTongPlaceNumber(phoneNumber) {
  try {
    const response = await fetch('/v1/tong-places/tong-place-number-duplicate-check', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        tongPlaceNumber: phoneNumber
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    
    // Return true if available (message is null)
    return result.message === null;
  } catch (error) {
    console.error('Phone number validation failed:', error);
    return false;
  }
}

// Usage in form validation
const isPhoneAvailable = await validateTongPlaceNumber('02-1234-5678');
if (!isPhoneAvailable) {
  showValidationError('This phone number is already registered to another site');
}
```

### Example 4: React Hook for Phone Validation
```javascript
import { useState, useEffect, useCallback } from 'react';

function useTongPlaceNumberValidation(phoneNumber) {
  const [isValidating, setIsValidating] = useState(false);
  const [isAvailable, setIsAvailable] = useState(null);
  const [validationError, setValidationError] = useState(null);
  
  const validateNumber = useCallback(async (number) => {
    if (!number || number.length < 10) {
      setIsAvailable(null);
      return;
    }
    
    setIsValidating(true);
    setValidationError(null);
    
    try {
      const response = await fetch('/v1/tong-places/tong-place-number-duplicate-check', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tongPlaceNumber: number })
      });
      
      if (!response.ok) {
        throw new Error(`Validation failed: ${response.status}`);
      }
      
      const result = await response.json();
      setIsAvailable(result.message === null);
    } catch (error) {
      setValidationError(error.message);
      setIsAvailable(null);
    } finally {
      setIsValidating(false);
    }
  }, []);
  
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      validateNumber(phoneNumber);
    }, 600);
    
    return () => clearTimeout(debounceTimer);
  }, [phoneNumber, validateNumber]);
  
  return { isValidating, isAvailable, validationError };
}

// Usage in form component
function TongPlacePhoneInput({ value, onChange, onValidation }) {
  const { isValidating, isAvailable, validationError } = useTongPlaceNumberValidation(value);
  
  useEffect(() => {
    onValidation?.(isAvailable);
  }, [isAvailable, onValidation]);
  
  return (
    <div className="phone-input-container">
      <input
        type="tel"
        value={value}
        onChange={onChange}
        placeholder="Site Phone Number (e.g., 02-1234-5678)"
        className={`phone-input ${
          isAvailable === false ? 'error' : 
          isAvailable === true ? 'success' : ''
        }`}
      />
      {isValidating && (
        <span className="validation-status">
          <i className="spinner" /> Checking availability...
        </span>
      )}
      {isAvailable === false && (
        <span className="error-message">
          This phone number is already registered to another construction site
        </span>
      )}
      {isAvailable === true && (
        <span className="success-message">
          Phone number is available
        </span>
      )}
      {validationError && (
        <span className="error-message">
          Unable to validate phone number: {validationError}
        </span>
      )}
    </div>
  );
}
```

### Example 5: Vue.js Composition API Integration
```javascript
import { ref, watch, debounceRef } from 'vue';

export function useTongPlaceNumberValidation() {
  const phoneNumber = ref('');
  const isValidating = ref(false);
  const isAvailable = ref(null);
  const validationError = ref(null);
  
  const debouncedPhoneNumber = debounceRef(phoneNumber, 500);
  
  const validatePhoneNumber = async (number) => {
    if (!number || number.length < 10) {
      isAvailable.value = null;
      validationError.value = null;
      return;
    }
    
    isValidating.value = true;
    validationError.value = null;
    
    try {
      const response = await fetch('/v1/tong-places/tong-place-number-duplicate-check', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tongPlaceNumber: number })
      });
      
      const result = await response.json();
      isAvailable.value = result.message === null;
    } catch (error) {
      validationError.value = error.message;
      isAvailable.value = null;
    } finally {
      isValidating.value = false;
    }
  };
  
  watch(debouncedPhoneNumber, validatePhoneNumber, { immediate: false });
  
  return {
    phoneNumber,
    isValidating,
    isAvailable,
    validationError,
    validatePhoneNumber
  };
}
```

### Example 6: Batch Validation for Multiple Sites
```javascript
async function validateMultipleTongPlaceNumbers(phoneNumbers) {
  const validationPromises = phoneNumbers.map(async (number) => {
    try {
      const response = await fetch('/v1/tong-places/tong-place-number-duplicate-check', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tongPlaceNumber: number })
      });
      
      const result = await response.json();
      return {
        phoneNumber: number,
        isAvailable: result.message === null,
        error: null
      };
    } catch (error) {
      return {
        phoneNumber: number,
        isAvailable: null,
        error: error.message
      };
    }
  });
  
  return Promise.all(validationPromises);
}

// Usage for bulk validation
const phoneNumbers = ['02-1234-5678', '051-987-6543', '031-555-1234'];
const validationResults = await validateMultipleTongPlaceNumbers(phoneNumbers);

validationResults.forEach(result => {
  if (result.error) {
    console.error(`Validation error for ${result.phoneNumber}: ${result.error}`);
  } else if (!result.isAvailable) {
    console.log(`${result.phoneNumber} is already in use`);
  } else {
    console.log(`${result.phoneNumber} is available`);
  }
});
```

## Integration Notes

### Related APIs
- `POST /v1/tong-places/` - TongPlace creation (requires unique phone number)
- `POST /v1/tong-places/create-tong-place-transaction` - Transaction-based creation
- `PATCH /v1/tong-places/manage/:tongPlaceUUID/info` - Site information updates
- `PATCH /v1/tong-places/business-number-duplicate-check` - Business number validation

### Form Integration Best Practices
- **Debounced Validation**: Use 500-600ms debounce to avoid excessive API calls
- **Visual Feedback**: Provide clear loading, success, and error states
- **Graceful Degradation**: Handle API failures without blocking form submission
- **Format Guidance**: Show expected format examples to users

### Phone Number Standardization
- **Format Normalization**: Consider client-side format standardization
- **International Support**: May need extension for international numbers
- **Alternative Contacts**: Support for multiple contact methods per site
- **Emergency Numbers**: Integration with emergency contact systems

### Business Rules Integration
- **Site Communications**: Ensures unique contact points for each site
- **Emergency Systems**: Integration with emergency notification systems  
- **Directory Services**: Supports site directory and lookup functions
- **Administrative Contact**: May integrate with administrative approval workflows

This endpoint ensures communication clarity and data quality by preventing duplicate phone numbers across construction sites in the platform.