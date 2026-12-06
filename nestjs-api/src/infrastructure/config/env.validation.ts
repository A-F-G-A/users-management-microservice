import Joi from 'joi';

export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3000),

  DB_HOST: Joi.string().hostname().default('localhost'),
  DB_PORT: Joi.number().port().default(3306),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().min(1).required(),
  DB_DATABASE: Joi.string().required(),
  // Used only by the optional Docker Compose MySQL service.
  MYSQL_ROOT_PASSWORD: Joi.string().optional(),
  DB_SSL: Joi.boolean().default(false),
  DB_ALLOW_PUBLIC_KEY_RETRIEVAL: Joi.boolean()
    .default(false)
    // Joi uses the `then` property as part of its conditional-schema API.
    // oxlint-disable-next-line unicorn/no-thenable
    .when('NODE_ENV', { is: 'development', then: Joi.boolean().default(true) }),

  JWT_SECRET: Joi.string().min(64).required(),
  JWT_EXPIRES_IN: Joi.string().pattern(/^\d+[smhd]$/).default('15m'),

  ADMIN_EMAIL: Joi.string().email().when('NODE_ENV', {
    is: 'production',
    // Joi uses `then` as a schema condition key, not as a Promise callback.
    // oxlint-disable-next-line unicorn/no-thenable
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  ADMIN_PASSWORD: Joi.string().min(10).max(72).when('NODE_ENV', {
    is: 'production',
    // Joi uses `then` as a schema condition key, not as a Promise callback.
    // oxlint-disable-next-line unicorn/no-thenable
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),

  CORS_ORIGIN: Joi.string().allow('').optional(),
}).and('ADMIN_EMAIL', 'ADMIN_PASSWORD');
