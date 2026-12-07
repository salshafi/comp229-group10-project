
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach
} from 'vitest';

import { apiRequest } from './api.js';

// Helper to create mock API responses
function createResponse({
  ok = true,
  status = 200,
  data = {}
} = {}) {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(data)
  };
}

describe('apiRequest service', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  // Test 1: Send a GET request to the API
  it('sends a GET request to the correct API endpoint', async () => {
    const responseData = {
      items: [{ _id: 'item123', title: 'Lost Backpack' }]
    };

    fetch.mockResolvedValueOnce(
      createResponse({ data: responseData })
    );

    const result = await apiRequest('/items');

    expect(fetch).toHaveBeenCalledWith('/api/items', {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    expect(result).toEqual(responseData);
  });

  // Test 2: Send a POST request with request options
  it('supports POST requests and sends the supplied options', async () => {
    const requestBody = {
      title: 'Lost Backpack',
      type: 'lost'
    };

    fetch.mockResolvedValueOnce(
      createResponse({
        data: { message: 'Item created successfully' }
      })
    );

    const result = await apiRequest('/items', {
      method: 'POST',
      body: JSON.stringify(requestBody)
    });

    expect(fetch).toHaveBeenCalledWith('/api/items', {
      method: 'POST',
      body: JSON.stringify(requestBody),
      headers: {
        'Content-Type': 'application/json'
      }
    });

    expect(result.message).toBe('Item created successfully');
  });

  // Test 3: Include the authentication token
  it('adds the authentication token to the request headers', async () => {
    localStorage.setItem('findit_token', 'test-token-123');

    fetch.mockResolvedValueOnce(
      createResponse({
        data: { message: 'Authenticated request successful' }
      })
    );

    await apiRequest('/auth/me');

    expect(fetch).toHaveBeenCalledWith('/api/auth/me', {
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-token-123'
      }
    });
  });

  // Test 4: Do not include Authorization when no token exists
  it('does not add an Authorization header when no token exists', async () => {
    fetch.mockResolvedValueOnce(
      createResponse({ data: { items: [] } })
    );

    await apiRequest('/items');

    const [, options] = fetch.mock.calls[0];

    expect(options.headers).toEqual({
      'Content-Type': 'application/json'
    });

    expect(options.headers.Authorization).toBeUndefined();
  });

  // Test 5: Support custom request headers
  it('preserves custom headers supplied in request options', async () => {
    fetch.mockResolvedValueOnce(
      createResponse({
        data: { message: 'Request successful' }
      })
    );

    await apiRequest('/items', {
      headers: {
        'X-Test-Header': 'FindIt-Test'
      }
    });

    expect(fetch).toHaveBeenCalledWith('/api/items', {
      headers: {
        'Content-Type': 'application/json',
        'X-Test-Header': 'FindIt-Test'
      }
    });
  });

  // Test 6: Return JSON response data
  it('returns the parsed JSON response data', async () => {
    const responseData = {
      user: {
        id: 'user123',
        name: 'John Smith'
      }
    };

    fetch.mockResolvedValueOnce(
      createResponse({ data: responseData })
    );

    const result = await apiRequest('/users/profile');

    expect(result).toEqual(responseData);
  });

  // Test 7: Handle unsuccessful API responses
  it('throws an error when the API response is unsuccessful', async () => {
    fetch.mockResolvedValueOnce(
      createResponse({
        ok: false,
        status: 401,
        data: {
          message: 'Unauthorized access'
        }
      })
    );

    await expect(
      apiRequest('/auth/me')
    ).rejects.toThrow('Unauthorized access');
  });

  // Test 8: Use the default error when no error message is provided
  it('uses the default error message when the API provides no message', async () => {
    fetch.mockResolvedValueOnce(
      createResponse({
        ok: false,
        status: 500,
        data: {}
      })
    );

    await expect(
      apiRequest('/items')
    ).rejects.toThrow('Request failed.');
  });

  // Test 9: Handle responses that cannot be parsed as JSON
  it('handles an invalid JSON response', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: vi.fn().mockRejectedValue(
        new Error('Invalid JSON')
      )
    });

    const result = await apiRequest('/items');

    expect(result).toEqual({});
  });
});
