/**
 * @swagger
 * tags:
 *   name: Friends
 *   description: Gestión de amistades y solicitudes de amistad
 */

/**
 * @swagger
 * /friends:
 *   get:
 *     summary: Obtener lista de amigos
 *     description: Obtiene la lista de todos los amigos del usuario autenticado.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de amigos obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendsListResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /friends/pending:
 *   get:
 *     summary: Obtener solicitudes pendientes
 *     description: Obtiene las solicitudes de amistad pendientes recibidas por el usuario autenticado.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Solicitudes pendientes obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendRequestsListResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /friends/sent:
 *   get:
 *     summary: Obtener solicitudes enviadas
 *     description: Obtiene las solicitudes de amistad enviadas por el usuario autenticado.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Solicitudes enviadas obtenidas exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendRequestsListResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /friends/send-request:
 *   post:
 *     summary: Enviar solicitud de amistad
 *     description: Envía una solicitud de amistad a otro usuario. Requiere autenticación.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SendFriendRequest'
 *     responses:
 *       200:
 *         description: Solicitud de amistad enviada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendSuccessResponse'
 *             example:
 *               success: true
 *               message: "Solicitud de amistad enviada"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Ya existe una solicitud pendiente o ya son amigos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /friends/accept-request:
 *   post:
 *     summary: Aceptar solicitud de amistad
 *     description: Acepta una solicitud de amistad pendiente. Requiere autenticación.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AcceptFriendRequest'
 *     responses:
 *       200:
 *         description: Solicitud de amistad aceptada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendSuccessResponse'
 *             example:
 *               success: true
 *               message: "Solicitud de amistad aceptada"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Solicitud de amistad no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /friends/reject-request:
 *   post:
 *     summary: Rechazar solicitud de amistad
 *     description: Rechaza una solicitud de amistad pendiente. Requiere autenticación.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RejectFriendRequest'
 *     responses:
 *       200:
 *         description: Solicitud de amistad rechazada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendSuccessResponse'
 *             example:
 *               success: true
 *               message: "Solicitud de amistad rechazada"
 *       400:
 *         description: Error de validación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Solicitud de amistad no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /friends/remove/{id}:
 *   delete:
 *     summary: Eliminar amigo
 *     description: Elimina a un usuario de la lista de amigos. Requiere autenticación.
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del amigo a eliminar
 *         example: "user-friend-id-123"
 *     responses:
 *       200:
 *         description: Amigo eliminado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/FriendSuccessResponse'
 *             example:
 *               success: true
 *               message: "Amigo eliminado"
 *       400:
 *         description: Error de validación (ID inválido)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationErrorResponse'
 *       401:
 *         description: No autenticado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Amigo no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */