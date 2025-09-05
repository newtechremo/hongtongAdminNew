#!/usr/bin/env node

/**
 * Dashboard Functions Test Suite (Day 4)
 * Tests the newly implemented dashboard analytics functions
 */

const { service } = require('./hongtongAdmin/src/service/service.js');

// Mock userInfo for testing
const mockUserInfo = {
  seq: 1,
  officeSeq: 'test-office-seq',
  role: 'admin',
  name: 'Test User'
};

// Override the userInfo module for testing
const originalUserInfo = require('./hongtongAdmin/src/utils/state.js');
originalUserInfo.getUserInfo = () => mockUserInfo;

/**
 * Test getDashboardStats function
 */
async function testGetDashboardStats() {
  console.log('\n🔍 Testing getDashboardStats() function...');
  
  try {
    const options = {
      contractorUUID: 'test-contractor-uuid',
      dateRange: '30days',
      includeComparison: true
    };
    
    console.log('Options:', JSON.stringify(options, null, 2));
    
    const result = await service.getDashboardStats(options);
    
    console.log('✅ getDashboardStats() executed successfully');
    console.log('📊 Result structure:');
    console.log('- totalSites:', result.totalSites);
    console.log('- totalWorkers:', result.totalWorkers); 
    console.log('- todayAttendance:', result.todayAttendance);
    console.log('- attendanceRate:', result.attendanceRate);
    console.log('- safetyScore:', result.safetyScore);
    console.log('- performanceScore:', result.performanceScore);
    console.log('- chartData keys:', Object.keys(result.chartData || {}));
    console.log('- monthlyTrends length:', result.monthlyTrends?.length || 0);
    
    return true;
  } catch (error) {
    console.error('❌ getDashboardStats() test failed:', error.message);
    return false;
  }
}

/**
 * Test getDashboardCharts function
 */
async function testGetDashboardCharts() {
  console.log('\n🔍 Testing getDashboardCharts() function...');
  
  try {
    const chartTypes = ['attendance', 'safety', 'performance', 'demographic'];
    
    for (const chartType of chartTypes) {
      console.log(`\n📈 Testing chart type: ${chartType}`);
      
      const options = {
        chartType: chartType,
        period: 'week',
        categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      };
      
      const result = await service.getDashboardCharts(options);
      
      console.log('✅ Chart data generated successfully');
      console.log('- Categories length:', result.categories?.length || 0);
      console.log('- Series count:', result.series?.length || 0);
      
      if (result.series && result.series.length > 0) {
        console.log('- First series name:', result.series[0].name);
        console.log('- First series data length:', result.series[0].data?.length || 0);
      }
    }
    
    return true;
  } catch (error) {
    console.error('❌ getDashboardCharts() test failed:', error.message);
    return false;
  }
}

/**
 * Test getMonthlyStats function
 */
async function testGetMonthlyStats() {
  console.log('\n🔍 Testing getMonthlyStats() function...');
  
  try {
    const options = {
      year: 2025,
      month: 9,
      includeComparison: true
    };
    
    console.log('Options:', JSON.stringify(options, null, 2));
    
    const result = await service.getMonthlyStats(options);
    
    console.log('✅ getMonthlyStats() executed successfully');
    console.log('📊 Result structure:');
    console.log('- Period:', JSON.stringify(result.period, null, 2));
    console.log('- User analytics keys:', Object.keys(result.userAnalytics || {}));
    console.log('- Construction metrics keys:', Object.keys(result.constructionMetrics || {}));
    console.log('- Financial performance keys:', Object.keys(result.financialPerformance || {}));
    
    return true;
  } catch (error) {
    console.error('❌ getMonthlyStats() test failed:', error.message);
    return false;
  }
}

/**
 * Test getComparisonStats function
 */
async function testGetComparisonStats() {
  console.log('\n🔍 Testing getComparisonStats() function...');
  
  try {
    const options = {
      currentPeriod: 'month',
      comparisonType: 'previous'
    };
    
    console.log('Options:', JSON.stringify(options, null, 2));
    
    const result = await service.getComparisonStats(options);
    
    console.log('✅ getComparisonStats() executed successfully');
    console.log('📊 Result structure:');
    console.log('- Period info:', JSON.stringify(result.period, null, 2));
    console.log('- Metrics keys:', Object.keys(result.metrics || {}));
    console.log('- Summary:', JSON.stringify(result.summary, null, 2));
    
    // Show sample metric
    if (result.metrics && result.metrics.activeSites) {
      console.log('- Sample metric (activeSites):', JSON.stringify(result.metrics.activeSites, null, 2));
    }
    
    return true;
  } catch (error) {
    console.error('❌ getComparisonStats() test failed:', error.message);
    return false;
  }
}

/**
 * Test getRealTimeData function
 */
async function testGetRealTimeData() {
  console.log('\n🔍 Testing getRealTimeData() function...');
  
  try {
    const options = {
      metrics: ['attendance', 'safety', 'alerts', 'system'],
      refreshInterval: 30
    };
    
    console.log('Options:', JSON.stringify(options, null, 2));
    
    const result = await service.getRealTimeData(options);
    
    console.log('✅ getRealTimeData() executed successfully');
    console.log('📊 Result structure:');
    console.log('- Timestamp:', result.timestamp);
    console.log('- Refresh interval:', result.refreshInterval);
    console.log('- Data keys:', Object.keys(result.data || {}));
    
    // Show detailed data for each metric
    Object.keys(result.data || {}).forEach(key => {
      console.log(`- ${key} data keys:`, Object.keys(result.data[key] || {}));
    });
    
    return true;
  } catch (error) {
    console.error('❌ getRealTimeData() test failed:', error.message);
    return false;
  }
}

/**
 * Test Highcharts compatibility
 */
async function testHighchartsCompatibility() {
  console.log('\n🔍 Testing Highcharts compatibility...');
  
  try {
    // Test line chart data structure
    const lineChartData = await service.getDashboardCharts({
      chartType: 'attendance',
      period: 'week'
    });
    
    // Verify Highcharts line chart structure
    const isValidLineChart = (
      Array.isArray(lineChartData.categories) &&
      Array.isArray(lineChartData.series) &&
      lineChartData.series.every(series => 
        series.name && series.type && Array.isArray(series.data)
      )
    );
    
    console.log('✅ Line chart structure validation:', isValidLineChart ? 'PASSED' : 'FAILED');
    
    // Test pie chart data structure
    const pieChartData = await service.getDashboardCharts({
      chartType: 'demographic',
      period: 'week'
    });
    
    // Verify Highcharts pie chart structure
    const isValidPieChart = (
      Array.isArray(pieChartData.series) &&
      pieChartData.series.length > 0 &&
      pieChartData.series[0].type === 'pie' &&
      Array.isArray(pieChartData.series[0].data) &&
      pieChartData.series[0].data.every(item => 
        item.name && typeof item.y === 'number'
      )
    );
    
    console.log('✅ Pie chart structure validation:', isValidPieChart ? 'PASSED' : 'FAILED');
    
    return isValidLineChart && isValidPieChart;
  } catch (error) {
    console.error('❌ Highcharts compatibility test failed:', error.message);
    return false;
  }
}

/**
 * Main test runner
 */
async function runAllTests() {
  console.log('🚀 Starting Dashboard Functions Test Suite (Day 4)');
  console.log('==========================================');
  
  const tests = [
    { name: 'getDashboardStats', fn: testGetDashboardStats },
    { name: 'getDashboardCharts', fn: testGetDashboardCharts }, 
    { name: 'getMonthlyStats', fn: testGetMonthlyStats },
    { name: 'getComparisonStats', fn: testGetComparisonStats },
    { name: 'getRealTimeData', fn: testGetRealTimeData },
    { name: 'Highcharts Compatibility', fn: testHighchartsCompatibility }
  ];
  
  const results = [];
  
  for (const test of tests) {
    console.log(`\n📝 Running ${test.name} test...`);
    
    const startTime = Date.now();
    try {
      const success = await test.fn();
      const duration = Date.now() - startTime;
      
      results.push({
        name: test.name,
        success: success,
        duration: duration
      });
      
      console.log(`⏱️  Duration: ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - startTime;
      results.push({
        name: test.name,
        success: false,
        duration: duration,
        error: error.message
      });
      console.error(`💥 Test failed with error: ${error.message}`);
    }
  }
  
  // Print summary
  console.log('\n📋 TEST SUMMARY');
  console.log('================');
  
  let passCount = 0;
  results.forEach(result => {
    const status = result.success ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${result.name} (${result.duration}ms)`);
    if (result.error) {
      console.log(`    Error: ${result.error}`);
    }
    if (result.success) passCount++;
  });
  
  console.log(`\n🎯 Results: ${passCount}/${results.length} tests passed`);
  console.log(`📊 Success rate: ${Math.round((passCount / results.length) * 100)}%`);
  
  if (passCount === results.length) {
    console.log('\n🎉 All dashboard functions are working correctly!');
    console.log('✨ Ready for dashboard integration');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the implementation.');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests()
    .then(() => {
      console.log('\n🏁 Test suite completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n💥 Test suite failed:', error);
      process.exit(1);
    });
}

module.exports = {
  runAllTests,
  testGetDashboardStats,
  testGetDashboardCharts,
  testGetMonthlyStats,
  testGetComparisonStats,
  testGetRealTimeData,
  testHighchartsCompatibility
};