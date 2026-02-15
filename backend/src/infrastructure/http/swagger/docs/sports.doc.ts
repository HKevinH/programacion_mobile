/**
 * @swagger
 * /sports/create:
 *   post:
 *     summary: Crea un nuevo deporte
 *     description: Registra un nuevo deporte en el sistema. El nombre del deporte debe ser único.
 *     tags: [Sports]
 *     requestBody:
 *          required: true
 *          content:
 *           application/json:
 *            schema:
 *             $ref: '#/components/schemas/CreateSportRequest'
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Deporte creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         data:
 *                           $ref: '#/components/schemas/Sports'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /sports:
 *   get:
 *     summary: Obtiene todos los deportes
 *     description: Retorna una lista de todos los deportes disponibles.
 *     tags: [Sports]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de deportes obtenida exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     success:
 *                       type: boolean
 *                       example: true
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Sports'
 *       400:
 *         description: Error al obtener los deportes
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /sports/update/{id}:
 *   put:
 *     summary: Actualiza un deporte existente
 *     description: Actualiza los datos de un deporte específico. El nombre del deporte debe ser único.
 *     tags: [Sports]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID del deporte a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSportRequest'
 *     responses:
 *       200:
 *         description: Deporte actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Sports'
 *       400:
 *         description: Datos inválidos o deporte no encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
