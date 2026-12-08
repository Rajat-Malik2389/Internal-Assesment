
import 'dotenv/config'
import { randomUUID } from 'node:crypto'

const BASE_URL = `http://localhost:${process.env.PORT || 5001}/api`

async function request(path, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, options)

  const data = await response.json()

  return {
    status: response.status,
    data,
  }
}

function assertStatus(result, expected, label) {
  if (result.status !== expected) {
    throw new Error(
      `${label}: Expected ${expected}, received ${result.status}. ${result.data.message || ''}`
    )
  }

  console.log(`PASS: ${label}`)
}

async function runTests() {
  try {
    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error('Temporarily configure ADMIN_EMAIL and ADMIN_PASSWORD in .env')
    }

    const suffix = randomUUID().slice(0, 8)

    // 1. Admin login
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
      }),
    })

    assertStatus(adminLogin, 200, 'Admin login')

    const adminToken = adminLogin.data.data.token

    if (adminLogin.data.data.user.role !== 'admin') {
      throw new Error('Test account does not have admin role')
    }

    const adminHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    }

    // 2. Create three different award categories
    const categories = ['Technology', 'Education', 'Business']
    const awardIds = []

    for (const category of categories) {
      const result = await request('/admin/awards', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify({
          title: `${category} Test Award ${suffix}`,
          category,
          description:
            `Recognizing outstanding achievements in ${category.toLowerCase()}.`,
          eligibility:
            'Qualified individuals demonstrating outstanding achievements.',
          ageGroup: 'All ages',
          status: 'Active',
        }),
      })

      assertStatus(result, 201, `Create ${category} award`)

      awardIds.push(result.data.data.award._id)
    }

    // 3. Register a new customer
    const customerEmail = `nomination-${suffix}@example.com`

    const customerRegistration = await request('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `OCAI Test ${suffix}`,
        email: customerEmail,
        password: 'NominationTest123',
      }),
    })

    assertStatus(customerRegistration, 201, 'Customer registration')

    const customerToken = customerRegistration.data.data.token

    const customerHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    }

    // Helper for creating nomination payloads
    const makeNomination = (awardId, ageGroup = '18+') => ({
      awardId,
      nominationFor: 'self',
      nomineeName: `Test Nominee ${suffix}`,
      ageGroup,
      mobile: '9876543210',
      email: customerEmail,
      socialMediaUrl: '',
      biography:
        'This nominee has demonstrated outstanding achievements and meaningful contributions.',
      ...(ageGroup === '8-17' && {
        guardian: {
          name: 'Demo Parent',
          relationship: 'Father',
          mobile: '9876543211',
          email: 'parent@example.com',
        },
      }),
    })

    // 4. First nomination: minor with guardian
    const first = await request('/nominations', {
      method: 'POST',
      headers: customerHeaders,
      body: JSON.stringify(
        makeNomination(awardIds[0], '8-17')
      ),
    })

    assertStatus(first, 201, 'First nomination with guardian')

    const firstId = first.data.data.nomination._id

    console.log(
      'Generated Nomination ID:',
      first.data.data.nomination.nominationId
    )

    // 5. Second distinct category
    const second = await request('/nominations', {
      method: 'POST',
      headers: customerHeaders,
      body: JSON.stringify(
        makeNomination(awardIds[1], '18+')
      ),
    })

    assertStatus(second, 201, 'Second distinct category')

    // 6. Duplicate category must be rejected
    const duplicate = await request('/nominations', {
      method: 'POST',
      headers: customerHeaders,
      body: JSON.stringify(
        makeNomination(awardIds[0], '18+')
      ),
    })

    assertStatus(duplicate, 409, 'Duplicate category prevention')

    // 7. Third distinct category must be rejected
    const third = await request('/nominations', {
      method: 'POST',
      headers: customerHeaders,
      body: JSON.stringify(
        makeNomination(awardIds[2], '18+')
      ),
    })

    assertStatus(third, 409, 'Maximum two categories')

    // 8. Customer nomination history
    const mine = await request('/nominations/me?page=1&limit=10', {
      headers: customerHeaders,
    })

    assertStatus(mine, 200, 'Customer nomination history')

    if (mine.data.data.pagination.total !== 2) {
      throw new Error('Expected exactly two nominations')
    }

    // 9. Customer cannot access admin APIs
    const customerAdminAccess = await request('/admin/nominations', {
      headers: customerHeaders,
    })

    assertStatus(
      customerAdminAccess,
      403,
      'Customer admin access restriction'
    )

    // 10. Admin can search nominations
    const adminList = await request(
      `/admin/nominations?search=${encodeURIComponent(suffix)}&page=1&limit=10`,
      { headers: adminHeaders }
    )

    assertStatus(adminList, 200, 'Admin nomination listing')

    // 11. Admin accepts first nomination and adds remarks
    const review = await request(
      `/admin/nominations/${firstId}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders,
        body: JSON.stringify({
          status: 'Accepted',
          adminRemarks: 'Test nomination accepted after review.',
        }),
      }
    )

    assertStatus(review, 200, 'Admin nomination review')

    if (review.data.data.nomination.status !== 'Accepted') {
      throw new Error('Nomination status was not updated')
    }

    console.log('\nAll nomination integration tests passed!')
    console.log('Test customer:', customerEmail)
    console.log('Created nominations: 2')

  } catch (error) {
    console.error('\nTEST FAILED:', error.message)
    process.exitCode = 1
  }
}

runTests()
