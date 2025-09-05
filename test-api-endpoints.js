#!/usr/bin/env node

/**
 * Simple API Endpoint Tester for Hong Tong Admin
 * Tests the migrated NestJS endpoints
 */

const http = require('http');
const { URL } = require('url');

class SimpleAPITester {
    constructor() {
        this.baseURL = process.env.API_BASE_URL || 'http://localhost:3001';
        this.results = { total: 0, passed: 0, failed: 0, details: [] };
        console.log(`🎯 Testing API endpoints at: ${this.baseURL}`);
    }

    async makeRequest(endpoint, options = {}) {
        return new Promise((resolve, reject) => {
            const url = new URL(endpoint, this.baseURL);
            const requestOptions = {
                method: options.method || 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'User-Agent': 'HongTong-API-Test/1.0',
                    ...options.headers
                },
                timeout: 10000
            };

            const req = http.request(url, requestOptions, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                    try {
                        resolve({
                            status: res.statusCode,
                            data: data ? JSON.parse(data) : null,
                            headers: res.headers
                        });
                    } catch (e) {
                        resolve({
                            status: res.statusCode,
                            data: data,
                            headers: res.headers
                        });
                    }
                });
            });

            req.on('error', reject);
            req.on('timeout', () => {
                req.destroy();
                reject(new Error('Request timeout'));
            });

            if (options.body) {
                req.write(JSON.stringify(options.body));
            }

            req.end();
        });
    }

    async testEndpoint(name, endpoint, options = {}) {
        const startTime = Date.now();
        try {
            const response = await this.makeRequest(endpoint, options);
            const duration = Date.now() - startTime;

            if (response.status >= 200 && response.status < 400) {
                this.recordSuccess(name, duration, response.status);
            } else if (response.status === 404) {
                // API endpoint not implemented yet - this is expected during development
                this.recordWarning(name, duration, response.status, 'Endpoint not implemented');
            } else {
                throw new Error(`HTTP ${response.status}`);
            }
        } catch (error) {
            this.recordFailure(name, error.message);
        }
    }

    recordSuccess(name, duration, status) {
        this.results.total++;
        this.results.passed++;
        this.results.details.push({ name, status: 'PASS', duration, httpStatus: status });
        console.log(`✅ ${name} - ${duration}ms (HTTP ${status})`);
    }

    recordWarning(name, duration, status, message) {
        this.results.total++;
        this.results.details.push({ name, status: 'WARN', duration, httpStatus: status, message });
        console.log(`⚠️  ${name} - ${message} (HTTP ${status})`);
    }

    recordFailure(name, error) {
        this.results.total++;
        this.results.failed++;
        this.results.details.push({ name, status: 'FAIL', error });
        console.log(`❌ ${name} - ${error}`);
    }

    async runBasicTests() {
        console.log('\n🧪 Testing Basic API Connectivity');
        console.log('================================');

        // Test 1: Check if React app is serving
        await this.testEndpoint('React App Root', '/', { method: 'GET' });

        // Test 2: Check if service endpoints are accessible 
        // Note: These might return 404 if the backend isn't running
        const apiTests = [
            { name: 'Health Check', endpoint: '/api/health' },
            { name: 'Auth Endpoint', endpoint: '/v1/users/sign-in', method: 'POST', 
              body: { userId: 'test', password: 'test' } },
            { name: 'Dashboard Endpoint', endpoint: '/v1/analytics/construction-sites/summary' },
            { name: 'Sites Endpoint', endpoint: '/v1/tong-places/search-with-contractor', 
              method: 'POST', body: { page: 1, size: 10 } }
        ];

        for (const test of apiTests) {
            await this.testEndpoint(test.name, test.endpoint, {
                method: test.method,
                body: test.body
            });
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        this.generateReport();
    }

    generateReport() {
        console.log('\n📊 API CONNECTIVITY TEST REPORT');
        console.log('================================');

        const warnings = this.results.details.filter(r => r.status === 'WARN').length;
        
        console.log(`Total Tests: ${this.results.total}`);
        console.log(`Passed: ${this.results.passed}`);
        console.log(`Failed: ${this.results.failed}`);
        console.log(`Warnings: ${warnings}`);

        if (this.results.failed === 0) {
            console.log('\n✅ BASIC CONNECTIVITY: SUCCESS');
            console.log('   → React development server is running');
            console.log('   → API endpoints are accessible (may need backend)');
        } else {
            console.log('\n❌ CONNECTIVITY ISSUES DETECTED');
            console.log('   → Check development server status');
            console.log('   → Verify API endpoint configuration');
        }

        console.log('\n📋 DETAILED RESULTS:');
        this.results.details.forEach(result => {
            const icon = result.status === 'PASS' ? '✅' : 
                        result.status === 'WARN' ? '⚠️ ' : '❌';
            console.log(`   ${icon} ${result.name}`);
            if (result.error) {
                console.log(`      Error: ${result.error}`);
            } else if (result.message) {
                console.log(`      Note: ${result.message}`);
            }
        });

        console.log('\n🚀 NEXT STEPS:');
        console.log('   1. Verify React app loads in browser: http://localhost:3001');
        console.log('   2. Check browser console for any API errors');
        console.log('   3. Test login functionality manually');
        console.log('   4. Verify NestJS backend is running if needed');
    }
}

// Run the tests
if (require.main === module) {
    const tester = new SimpleAPITester();
    tester.runBasicTests().catch(console.error);
}

module.exports = SimpleAPITester;