/**
 * @swagger
 * /courts/create:
 *   post:
 *     summary: Crea una cancha para arriendo
 *     description: Solo usuarios con rol court_landlord pueden registrar canchas.
 *     tags: [Courts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/CreateCourtRequest'
 *     responses:
 *       201:
 *         description: Cancha creada exitosamente
 *       400:
 *         description: Error de validación
 *       401:
 *         description: No autenticado
 *       403:
 *         description: Rol no autorizado
 *
 * /courts/me:
 *   get:
 *     summary: Lista las canchas del arrendador autenticado
 *     tags: [Courts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de canchas
 *
 * /courts/{id}:
 *   get:
 *     summary: Obtiene una cancha por ID
 *     tags: [Courts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Cancha encontrada
 *       404:
 *         description: Cancha no encontrada
 *
 * /courts/update/{id}:
 *   put:
 *     summary: Actualiza una cancha del arrendador autenticado
 *     tags: [Courts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             $ref: '#/components/schemas/UpdateCourtRequest'
 *     responses:
 *       200:
 *         description: Cancha actualizada
 */
