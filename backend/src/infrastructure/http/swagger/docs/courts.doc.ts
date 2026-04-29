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
 *
 * /courts/recommendations/chat:
 *   post:
 *     summary: Chat de recomendaciones de canchas con IA
 *     description: Recibe un prompt del atleta y devuelve una respuesta en lenguaje natural con canchas sugeridas.
 *     tags: [Courts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [prompt]
 *             properties:
 *               prompt:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 400
 *                 example: Quiero canchas de futbol cerca y bien calificadas
 *               limit:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10
 *                 example: 3
 *               radiusKm:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 100
 *                 example: 15
 *     responses:
 *       200:
 *         description: Recomendaciones generadas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     message:
 *                       type: string
 *                       example: Te recomiendo 3 canchas cercanas con buenas reseñas.
 *                     provider:
 *                       type: string
 *                       enum: [gemini, openrouter, none]
 *                       example: gemini
 *                     courts:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Court'
 *       400:
 *         description: Error de validación del prompt o parámetros
 *       401:
 *         description: No autenticado
 */
