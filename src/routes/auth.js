export async function authRoutes(fastify, options) {
  const { authService } = options;

  fastify.post(
    "/login",
    {
      schema: {
        body: {
          type: "object",
          required: ["username", "password"],
          properties: {
            username: { type: "string" },
            password: { type: "string" },
          },
        },
        response: {
          200: {
            type: "object",
            properties: {
              token: { type: "string" },
              message: { type: "string" },
            },
          },
          401: {
            type: "object",
            properties: {
              error: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { username, password } = request.body;

      const user = await authService.authenticate(username, password);

      if (!user) {
        return reply.status(401).send({
          error: "Credenciais inválidas",
        });
      }

      const token = fastify.jwt.sign(
        { username: user.username },
        { expiresIn: "24h" }
      );

      return {
        token,
        message: "Login realizado com sucesso",
      };
    }
  );
}
