# PATCH /v1/tong-places/business-number-duplicate-check - Business Registration Number Validation

## Overview

Validates whether a business registration number is already in use by an existing contractor in the system. This endpoint is essential for preventing duplicate contractor registration and ensuring data integrity during TongPlace creation workflows.

**Key Features:**
- Business registration number format validation
- Real-time duplicate checking against existing contractors
- Simple boolean-style response for integration with forms
- No authentication required for validation (public utility endpoint)
- Fast response optimized for form validation workflows

**Business Context:**
- Essential for Korean construction industry compliance (unique business registration requirements)
- Prevents duplicate contractor creation during site setup
- Supports data quality and regulatory compliance
- Integrates with contractor onboarding and verification processes
- Enables real-time form validation in user interfaces

## Technical Specification

**Endpoint:** `PATCH /v1/tong-places/business-number-duplicate-check`  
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
| `businessRegisterNumber` | string | Yes | Business registration number to validate (Korean format) |

### Business Registration Number Format
- **Korean Format**: 10-digit number (e.g., "1234567890")
- **Validation**: Automatic format validation applied
- **Standardization**: Input normalized before checking

## Response Schema

### Success Response - Number Already Exists (200 OK)
```json
{
  "message": "already used business register number."
}
```

### Success Response - Number Available (200 OK)
```json
{
  "message": null
}
```

### Error Responses

**400 Bad Request** (Invalid Format)
```json
{
  "statusCode": 400,
  "message": "businessRegisterNumber must be a valid Korean business registration number",
  "error": "Bad Request"
}
```

**400 Bad Request** (Missing Parameter)
```json
{
  "statusCode": 400,
  "message": "businessRegisterNumber is required",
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

### 1. Input Validation
- Validate business registration number format using Korean validation rules
- Ensure required parameter is present
- Apply standardization (remove spaces, normalize format)

### 2. Duplicate Check Process
- Search existing contractors by exact business registration number match
- Use try-catch pattern to handle found/not found scenarios
- Return appropriate message based on search results

### 3. Response Handling
- **Found**: Return "already used" message
- **Not Found**: Return null message
- **Error**: Handle database errors gracefully

## Database Operations

### Query Pattern
```sql
SELECT contractor.uuid 
FROM contractors contractor
WHERE contractor.businessRegisterNumber = ?
LIMIT 1
```

### Performance Considerations
- **Indexed Search**: Business registration number indexed for fast lookup
- **Minimal Data**: Only checks existence, no full entity retrieval
- **Query Optimization**: Uses LIMIT 1 for efficient existence checking

## Usage Examples

### Example 1: Check Available Number
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/business-number-duplicate-check" \
  -H "Content-Type: application/json" \
  -d '{
    "businessRegisterNumber": "1234567890"
  }'
```

### Example 2: Check Already Used Number
```bash
curl -X PATCH "https://api.tongpeople.com/v1/tong-places/business-number-duplicate-check" \
  -H "Content-Type: application/json" \
  -d '{
    "businessRegisterNumber": "9876543210"
  }'
```

### Example 3: Form Validation Integration
```javascript
async function validateBusinessNumber(businessNumber) {
  try {
    const response = await fetch('/v1/tong-places/business-number-duplicate-check', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        businessRegisterNumber: businessNumber
      })
    });
    
    const result = await response.json();
    
    // Return true if available (message is null)
    return result.message === null;
  } catch (error) {
    console.error('Business number validation failed:', error);
    return false;
  }
}

// Usage in form validation
const isAvailable = await validateBusinessNumber('1234567890');
if (!isAvailable) {
  showError('This business registration number is already in use');
}
```

### Example 4: React Hook Integration
```javascript
import { useState, useEffect } from 'react';

function useBusinessNumberValidation(businessNumber) {
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState(null);
  const [error, setError] = useState(null);
  
  useEffect(() => {
    if (!businessNumber || businessNumber.length !== 10) {
      setIsAvailable(null);
      return;
    }
    
    const validateNumber = async () => {
      setIsChecking(true);
      setError(null);
      
      try {
        const response = await fetch('/v1/tong-places/business-number-duplicate-check', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessRegisterNumber: businessNumber })
        });
        
        if (!response.ok) {
          throw new Error(`Validation failed: ${response.status}`);
        }
        
        const result = await response.json();
        setIsAvailable(result.message === null);
      } catch (err) {
        setError(err.message);
        setIsAvailable(null);
      } finally {
        setIsChecking(false);
      }
    };
    
    const debounceTimer = setTimeout(validateNumber, 500);
    return () => clearTimeout(debounceTimer);
  }, [businessNumber]);
  
  return { isChecking, isAvailable, error };
}

// Usage in component
function BusinessNumberInput({ value, onChange }) {
  const { isChecking, isAvailable, error } = useBusinessNumberValidation(value);
  
  return (
    <div>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder="Business Registration Number"
        maxLength={10}
      />
      {isChecking && <span>Checking...</span>}
      {isAvailable === false && <span className="error">Number already in use</span>}
      {isAvailable === true && <span className="success">Number available</span>}
      {error && <span className="error">Validation error: {error}</span>}
    </div>
  );
}
```

### Example 5: Server-Side Form Validation
```javascript
// Express.js middleware example
function validateBusinessNumberMiddleware(req, res, next) {
  const { businessRegisterNumber } = req.body;
  
  if (!businessRegisterNumber) {
    return next(); // Skip validation if not provided
  }
  
  fetch('http://internal-api/v1/tong-places/business-number-duplicate-check', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ businessRegisterNumber })
  })
  .then(response => response.json())
  .then(result => {
    if (result.message !== null) {
      return res.status(409).json({
        error: 'Business registration number already in use',
        field: 'businessRegisterNumber'
      });
    }
    next();
  })
  .catch(error => {
    console.error('Business number validation error:', error);
    next(error);
  });
}
```

## Integration Notes

### Related APIs
- `POST /v1/tong-places/` - TongPlace creation (uses validation results)
- `POST /v1/tong-places/create-tong-place-transaction` - Transaction creation
- `GET /v1/tong-places/existing-contractor` - Existing contractor search
- `PATCH /v1/tong-places/tong-place-number-duplicate-check` - Phone number validation

### Form Integration Patterns
- **Real-time Validation**: Integrate with form field blur/change events
- **Debounced Requests**: Use debouncing to avoid excessive API calls
- **User Feedback**: Provide clear visual feedback for validation states
- **Error Handling**: Handle network errors and API downtime gracefully

### Business Rules Integration
- **Contractor Creation**: Must pass validation before contractor creation
- **Site Association**: Validation required when associating existing contractors
- **Data Quality**: Ensures unique business registration across the system
- **Compliance**: Supports Korean business registration requirements

### Performance Optimization
- **Caching**: Consider client-side caching for recently checked numbers
- **Batch Validation**: For bulk operations, consider batch validation endpoints
- **Rate Limiting**: Implement client-side rate limiting for better UX
- **Offline Handling**: Graceful degradation when API is unavailable

This endpoint is crucial for maintaining data integrity and supporting smooth user experiences during contractor and construction site creation workflows.