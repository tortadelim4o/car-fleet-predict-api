export class AuthService {
  constructor(apiUser, apiPassword) {
    this.apiUser = apiUser;
    this.apiPassword = apiPassword;
  }

  async authenticate(username, password) {
    if (username === this.apiUser && password === this.apiPassword) {
      return {
        username,
        authenticated: true,
      };
    }
    return null;
  }

  async verifyToken(token, fastify) {
    try {
      const decoded = fastify.jwt.verify(token);
      return decoded;
    } catch (error) {
      return null;
    }
  }
}
