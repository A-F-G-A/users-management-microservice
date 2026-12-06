import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { DomainExceptionFilter } from '../src/common/filters/domain-exception.filter.js';
import { UsersService } from '../src/modules/users/application/services/users.service.js';
import { UserRole } from '../src/modules/roles/domain/enums/user-role.enum.js';

function createValidImei(): string {
  const base = `35${Date.now()}`.slice(0, 14);
  const digits = base.split('').map(Number);
  const sum = digits.reduce((total, digit, index) => {
    if (index % 2 === 1) {
      const doubled = digit * 2;
      return total + (doubled > 9 ? doubled - 9 : doubled);
    }
    return total + digit;
  }, 0);
  return `${base}${(10 - (sum % 10)) % 10}`;
}

describe('Actividad A1 - API REST (e2e)', () => {
  let app!: INestApplication;
  let adminToken = '';
  let userToken = '';
  let userId = '';
  let celularId = '';
  let imei = '';
  const adminEmail = `admin.${Date.now()}@example.test`;
  const adminPassword = 'AdminE2E2026!Secure';
  const userEmail = `user.${Date.now()}@example.test`;
  const userPassword = 'UserE2E2026!Secure';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
      }),
    );
    app.useGlobalFilters(new DomainExceptionFilter());
    await app.init();

    // Roles are inserted idempotently by the application bootstrap hook.
    const users = app.get(UsersService);
    await users.create(
      { nombre: 'Administrador E2E', email: adminEmail, password: adminPassword },
      UserRole.ADMIN,
    );

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword })
      .expect(200);
    adminToken = adminLogin.body.accessToken as string;

    const userRegistration = await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({ nombre: 'Usuario E2E', email: userEmail, password: userPassword })
      .expect(201);
    userId = userRegistration.body.id as string;
    expect(userRegistration.body).not.toHaveProperty('passwordHash');

    const userLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: userEmail, password: userPassword })
      .expect(200);
    userToken = userLogin.body.accessToken as string;
  }, 60_000);

  afterAll(async () => {
    await app?.close();
  });

  it('GET /health verifica la API y MySQL', async () => {
    const response = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(response.body.status).toBe('UP');
    expect(response.body.database).toBe('UP');
  });

  it('rechaza recursos protegidos cuando falta JWT', async () => {
    await request(app.getHttpServer()).get('/api/v1/celulares').expect(401);
  });

  it('permite a USER consultar celulares', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/celulares?page=1&limit=20')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
  });

  it('rechaza la creación de celulares para USER', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/celulares')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ marca: 'No autorizado' })
      .expect(403);
  });

  it('permite a ADMIN gestionar usuarios sin exponer el hash', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nombre: 'Usuario CRUD', email: `crud.${Date.now()}@example.test`, password: 'CrudE2E2026!Secure', role: 'USER' })
      .expect(201);

    const id = created.body.id as string;
    expect(created.body).not.toHaveProperty('passwordHash');

    await request(app.getHttpServer())
      .get(`/api/v1/users/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/users/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nombre: 'Usuario CRUD actualizado' })
      .expect(200);

    await request(app.getHttpServer())
      .delete(`/api/v1/users/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/api/v1/users/${id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  });

  it('permite a ADMIN ejecutar CRUD completo de celulares y buscar por IMEI', async () => {
    imei = createValidImei();
    const payload = {
      marca: 'Samsung',
      imei,
      pulgadas: 6.7,
      megapixeles: 50,
      ram: 8,
      almacenamientoPrincipal: 256,
      almacenamientoSecundario: null,
      sistemaOperativo: 'Android 15',
      operador: 'Libre',
      tecnologiaBanda: '2G/3G/4G/5G',
      wifi: true,
      bluetooth: true,
      camaras: 3,
      marcaCpu: 'Qualcomm',
      velocidadCpu: 3.2,
      nfc: true,
      huella: true,
      ir: false,
      resisteAgua: true,
      cantidadSim: 2,
    };

    const created = await request(app.getHttpServer())
      .post('/api/v1/celulares')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload)
      .expect(201);
    celularId = created.body.id as string;
    expect(created.body).toMatchObject({ marca: 'Samsung', imei, ram: 8 });

    await request(app.getHttpServer())
      .get('/api/v1/celulares')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/celulares/${celularId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/v1/celulares/by-imei/${imei}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .patch(`/api/v1/celulares/${celularId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ram: 12, almacenamientoPrincipal: 512 })
      .expect(200)
      .expect(({ body }) => expect(body.ram).toBe(12));

    await request(app.getHttpServer())
      .post('/api/v1/celulares')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload)
      .expect(409);

    await request(app.getHttpServer())
      .delete(`/api/v1/celulares/${celularId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/api/v1/celulares/${celularId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(404);
  }, 60_000);

  it('rechaza un IMEI que no supera Luhn', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/celulares')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        marca: 'Samsung',
        imei: '490154203237517',
        pulgadas: 6.7,
        megapixeles: 50,
        ram: 8,
        almacenamientoPrincipal: 256,
        almacenamientoSecundario: null,
        sistemaOperativo: 'Android',
        operador: 'Libre',
        tecnologiaBanda: '5G',
        wifi: true,
        bluetooth: true,
        camaras: 3,
        marcaCpu: 'Qualcomm',
        velocidadCpu: 3.2,
        nfc: true,
        huella: true,
        ir: false,
        resisteAgua: true,
        cantidadSim: 2,
      })
      .expect(400);
  });

  it('el endpoint /auth/me devuelve el perfil del usuario autenticado', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
    expect(response.body).toMatchObject({ id: userId, email: userEmail, role: 'USER' });
  });
});
