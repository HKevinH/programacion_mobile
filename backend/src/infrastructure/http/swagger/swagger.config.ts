import swaggerJsdoc from 'swagger-jsdoc';
import { envConfig } from '../../../shared/env/envConfig';

const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'DDD Backend API',
            version: '1.0.0',
            description: 'API REST documentada con Swagger — Arquitectura DDD + Clean Architecture',
            contact: {
                name: 'API Support',
            },
        },
        servers: [
            {
                url: `http://localhost:${envConfig.port}/api`,
                description: 'Development server',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                    description: 'Firebase ID Token obtenido del login',
                },
            },
            schemas: {
                Sports: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' },
                        name: { type: 'string', example: 'Football' },
                        iconKey: { type: 'string', example: 'football-outline' },
                        isActive: { type: 'boolean', example: true },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                User: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' },
                        firstName: { type: 'string', example: 'John' },
                        lastName: { type: 'string', example: 'Doe' },
                        fullName: { type: 'string', example: 'John Doe' },
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        birthDate: { type: 'string', format: 'date', example: '1990-05-15' },
                        isOnline: { type: 'boolean', example: true },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                ConnectUserRequest: {
                    type: 'object',
                    required: ['firstName', 'lastName', 'email', 'birthDate'],
                    properties: {
                        firstName: { type: 'string', minLength: 2, example: 'John' },
                        lastName: { type: 'string', minLength: 2, example: 'Doe' },
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        birthDate: { type: 'string', format: 'date', example: '1990-05-15' },
                    },
                },
                RegisterUserRequest: {
                    type: 'object',
                    required: ['firstName', 'lastName', 'email', 'password', 'birthDate'],
                    properties: {
                        firstName: { type: 'string', minLength: 2, example: 'John', description: 'User first name (min 2 characters)' },
                        lastName: { type: 'string', minLength: 2, example: 'Doe', description: 'User last name (min 2 characters)' },
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        password: { type: 'string', minLength: 6, example: 'securePassword123', description: 'Password for Firebase Authentication (min 6 characters)' },
                        birthDate: { type: 'string', format: 'date', example: '1990-05-15', description: 'Birth date in ISO format (user must be 13-120 years old)' },
                    },
                },
                CreateUserResponse: {
                    type: 'object',
                    properties: {
                        uid: { type: 'string', example: 'firebase-uid-123', description: 'Firebase Authentication UID' },
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        firstName: { type: 'string', example: 'John' },
                        lastName: { type: 'string', example: 'Doe' },
                        fullName: { type: 'string', example: 'John Doe' },
                    },
                },
                LoginRequest: {
                    type: 'object',
                    required: ['email', 'password'],
                    properties: {
                        email: { type: 'string', format: 'email', example: 'john@example.com' },
                        password: { type: 'string', example: 'securePassword123' },
                    },
                },
                LoginResponse: {
                    type: 'object',
                    properties: {
                        user: {
                            type: 'object',
                            properties: {
                                uid: { type: 'string', example: 'firebase-uid-123' },
                                email: { type: 'string', format: 'email', example: 'john@example.com' },
                                firstName: { type: 'string', example: 'John' },
                                lastName: { type: 'string', example: 'Doe' },
                                fullName: { type: 'string', example: 'John Doe' },
                            },
                        },
                        tokens: {
                            type: 'object',
                            properties: {
                                idToken: { type: 'string', description: 'JWT token for API authentication' },
                                refreshToken: { type: 'string', description: 'Token to refresh the idToken' },
                                expiresIn: { type: 'string', example: '3600', description: 'Token expiration time in seconds' },
                            },
                        },
                    },
                },
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: { type: 'object' },
                    },
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        error: { type: 'string', example: 'USER_NOT_FOUND' },
                        message: { type: 'string', example: 'User not found: abc123' },
                    },
                },
                CreateSportRequest: {
                    type: 'object',
                    required: ['name', 'iconKey'],
                    properties: {
                        name: { type: 'string', minLength: 2, example: 'Football', description: 'Name of the sport (min 2 characters)' },
                        iconKey: { type: 'string', example: 'football-outline', description: 'Semantic icon key for the sport' },
                        isActive: { type: 'boolean', example: true, description: 'Indicates if the sport is active' },
                    },
                },
                CourtLocation: {
                    type: 'object',
                    required: ['latitude', 'longitude'],
                    properties: {
                        latitude: { type: 'number', format: 'double', example: -0.1807 },
                        longitude: { type: 'number', format: 'double', example: -78.4678 },
                    },
                },
                Court: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        landlordId: { type: 'string' },
                        name: { type: 'string', example: 'Cancha Norte' },
                        description: { type: 'string', example: 'Cancha techada con camerinos y parqueadero' },
                        location: { $ref: '#/components/schemas/CourtLocation' },
                        sportIds: {
                            type: 'array',
                            items: { type: 'string' },
                            example: ['sport-id-1', 'sport-id-2'],
                        },
                        rentalPrice: { type: 'number', format: 'double', example: 35 },
                        allowsOnlinePayment: { type: 'boolean', example: true },
                        imageUrls: {
                            type: 'array',
                            items: { type: 'string' },
                            example: ['https://.../court-image-1.jpg'],
                        },
                        isActive: { type: 'boolean', example: true },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                CreateCourtRequest: {
                    type: 'object',
                    required: [
                        'name',
                        'description',
                        'location',
                        'sportIds',
                        'rentalPrice',
                        'allowsOnlinePayment',
                    ],
                    properties: {
                        name: { type: 'string', minLength: 2, example: 'Cancha Norte' },
                        description: { type: 'string', minLength: 10, example: 'Cancha sintética iluminada' },
                        location: { $ref: '#/components/schemas/CourtLocation' },
                        sportIds: { type: 'array', items: { type: 'string' } },
                        rentalPrice: { type: 'number', format: 'double', minimum: 0.01, example: 30 },
                        allowsOnlinePayment: { type: 'boolean', example: false },
                        images: {
                            type: 'array',
                            description: 'Mínimo 1 y máximo 5 imágenes (JPG/PNG/WEBP)',
                            items: { type: 'string', format: 'binary' },
                            minItems: 1,
                            maxItems: 5,
                        },
                    },
                },
                UpdateCourtRequest: {
                    allOf: [
                        { $ref: '#/components/schemas/CreateCourtRequest' },
                        {
                            type: 'object',
                            properties: {
                                isActive: { type: 'boolean', example: true },
                            },
                        },
                    ],
                },
                // ========== Friends Schemas ==========
                SendFriendRequest: {
                    type: 'object',
                    required: ['to'],
                    properties: {
                        to: { 
                            type: 'string', 
                            minLength: 1, 
                            example: 'user-receiver-id-123', 
                            description: 'ID del usuario a quien se le envía la solicitud de amistad' 
                        },
                    },
                },
                AcceptFriendRequest: {
                    type: 'object',
                    required: ['requestId'],
                    properties: {
                        requestId: { 
                            type: 'string', 
                            minLength: 1, 
                            example: 'friend-request-id-456', 
                            description: 'ID de la solicitud de amistad a aceptar' 
                        },
                    },
                },
                RejectFriendRequest: {
                    type: 'object',
                    required: ['requestId'],
                    properties: {
                        requestId: { 
                            type: 'string', 
                            minLength: 1, 
                            example: 'friend-request-id-456', 
                            description: 'ID de la solicitud de amistad a rechazar' 
                        },
                    },
                },
                RemoveFriendParams: {
                    type: 'object',
                    required: ['id'],
                    properties: {
                        id: { 
                            type: 'string', 
                            minLength: 1, 
                            example: 'friend-user-id-789', 
                            description: 'ID del amigo a eliminar' 
                        },
                    },
                },
                FriendSuccessResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        message: { type: 'string', example: 'Operación realizada exitosamente' },
                    },
                },
                ValidationErrorResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        error: { type: 'string', example: 'VALIDATION_ERROR' },
                        message: { type: 'string', example: 'Validation failed' },
                        details: {
                            type: 'array',
                            items: {
                                type: 'object',
                                properties: {
                                    field: { type: 'string', example: 'to' },
                                    message: { type: 'string', example: 'El ID del usuario a quien se le envía la solicitud es requerido' },
                                    code: { type: 'string', example: 'too_small' },
                                },
                            },
                        },
                    },
                },
                Friend: {
                    type: 'object',
                    properties: {
                        friendId: { type: 'string', example: 'user-id-123' },
                        friendName: { type: 'string', example: 'John Doe' },
                        friendEmail: { type: 'string', format: 'email', example: 'john@example.com' },
                        friendPhotoUrl: { type: 'string', nullable: true, example: 'https://example.com/photo.jpg' },
                        isOnline: { type: 'boolean', example: true },
                        friendshipDate: { type: 'string', format: 'date-time' },
                    },
                },
                FriendRequest: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', example: 'request-id-456' },
                        senderId: { type: 'string', example: 'user-sender-id-123' },
                        receiverId: { type: 'string', example: 'user-receiver-id-789' },
                        status: { type: 'string', enum: ['PENDING', 'ACCEPTED', 'REJECTED'], example: 'PENDING' },
                        createdAt: { type: 'string', format: 'date-time' },
                        updatedAt: { type: 'string', format: 'date-time' },
                    },
                },
                FriendsListResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Friend' },
                        },
                    },
                },
                FriendRequestsListResponse: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: true },
                        data: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/FriendRequest' },
                        },
                    },
                },
            },
        },
    },
    apis: [
        './src/infrastructure/http/swagger/docs/*.ts',
    ],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
