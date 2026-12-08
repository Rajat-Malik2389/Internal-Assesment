
import 'dotenv/config'

const BASE_URL = `http://localhost:${process.env.PORT || 5001}/api`

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, options)
  const data = await response.json()

  return {
    status: response.status,
    data,
  }
}

const runTests = async () => {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error('Admin credentials are missing from .env')
    }

    // 1. Admin login
    console.log('\n1. Testing admin login...')

    const login = await request('/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      }),
    })

    if (login.status !== 200 || !login.data.data?.token) {
      throw new Error(
        `Admin login failed: ${login.data.message}`
      )
    }

    const token = login.data.data.token

    console.log('PASS: Admin login successful')
    console.log('Role:', login.data.data.user.role)

    if (login.data.data.user.role !== 'admin') {
      throw new Error('Account does not have admin permissions')
    }

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }

    // 2. Fetch admin awards
    console.log('\n2. Testing admin award listing...')

    const listing = await request('/admin/awards?page=1&limit=10', {
      headers: authHeaders,
    })

    if (listing.status !== 200) {
      throw new Error(listing.data.message)
    }

    console.log('PASS: Admin award listing works')
    console.log('Existing awards:', listing.data.data.pagination.total)

    // 3. Create award
    console.log('\n3. Testing award creation...')

    const created = await request('/admin/awards', {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: `API Test Award ${Date.now()}`,
        category: 'Technology',
        description:
          'Recognizing outstanding technological contributions and innovation.',
        eligibility:
          'Developers, technology innovators and researchers.',
        ageGroup: '18+',
        status: 'Active',
      }),
    })

    if (created.status !== 201) {
      throw new Error(created.data.message)
    }

    const awardId = created.data.data.award._id

    console.log('PASS: Award created successfully')
    console.log('Award ID:', awardId)

    // 4. Update award status
    console.log('\n4. Testing award update...')

    const updated = await request(`/admin/awards/${awardId}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        status: 'Inactive',
      }),
    })

    if (updated.status !== 200) {
      throw new Error(updated.data.message)
    }

    console.log('PASS: Award updated successfully')
    console.log('Updated status:', updated.data.data.award.status)

    // 5. Test unauthenticated access
    console.log('\n5. Testing unauthorized access...')

    const unauthorized = await request('/admin/awards')

    if (unauthorized.status !== 401) {
      throw new Error('Unauthenticated access was not rejected')
    }

    console.log('PASS: Missing JWT correctly rejected')

    console.log('\nAll admin award API tests passed!')

  } catch (error) {
    console.error('\nTEST FAILED:', error.message)
    process.exitCode = 1
  }
}

runTests()
