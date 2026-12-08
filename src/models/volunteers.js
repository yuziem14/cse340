import db from './db.js';

/**
 * Adds a volunteer signup for a project. Idempotent — if the user is already
 * volunteering for the project, nothing happens.
 */
const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO volunteer (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
    `;

    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

/**
 * Removes a volunteer signup for a project.
 */
const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM volunteer
        WHERE user_id = $1 AND project_id = $2
    `;

    const queryParams = [userId, projectId];
    await db.query(query, queryParams);
};

/**
 * Checks whether a given user is signed up as a volunteer for a given project.
 */
const isUserVolunteering = async (userId, projectId) => {
    const query = `
        SELECT 1
        FROM volunteer
        WHERE user_id = $1 AND project_id = $2
    `;

    const queryParams = [userId, projectId];
    const result = await db.query(query, queryParams);

    return result.rows.length > 0;
};

/**
 * Returns all projects a given user has signed up to volunteer for, with
 * sponsoring organization info joined in.
 */
const getProjectsByVolunteerId = async (userId) => {
    const query = `
        SELECT
            project.project_id,
            project.title,
            project.description,
            project.location,
            project.project_date,
            organization.organization_id,
            organization.name AS organization_name
        FROM public.volunteer
        INNER JOIN public.project
            ON volunteer.project_id = project.project_id
        INNER JOIN public.organization
            ON project.organization_id = organization.organization_id
        WHERE volunteer.user_id = $1
        ORDER BY project.project_date ASC
    `;

    const queryParams = [userId];
    const result = await db.query(query, queryParams);

    return result.rows;
};

export {
    addVolunteer,
    removeVolunteer,
    isUserVolunteering,
    getProjectsByVolunteerId
};
