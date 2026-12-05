
const request = require('supertest');
const app = require('../server');
const pool = require('../db');

describe('POST /users Integration Test', () => {

    let testEmail;

    beforeEach(() => {
        testEmail = `test_${Date.now()}@gmail.com`;
    });

    afterEach(async () => {
        await pool.query(
            'DELETE FROM users WHERE email = $1',
            [testEmail]
        );
    });

    test('should create and store a user in PostgreSQL', async () => {

        const response = await request(app)
            .post('/users')
            .send({
                name: 'Uzair',
                email: testEmail
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.user.name).toBe('Uzair');

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1',
            [testEmail]
        );

        expect(result.rows.length).toBe(1);
        expect(result.rows[0].email).toBe(testEmail);
    });

});
