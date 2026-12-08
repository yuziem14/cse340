import { addVolunteer, removeVolunteer } from '../models/volunteers.js';

const processAddVolunteer = async (req, res) => {
    const projectId = req.params.projectId;
    const userId = req.session.user.user_id;

    await addVolunteer(userId, projectId);

    req.flash('success', 'You are now volunteering for this project!');
    res.redirect(`/project/${projectId}`);
};

const processRemoveVolunteer = async (req, res) => {
    const projectId = req.params.projectId;
    const userId = req.session.user.user_id;
    const returnTo = req.body?.returnTo || `/project/${projectId}`;

    await removeVolunteer(userId, projectId);

    req.flash('success', 'You have been removed as a volunteer.');
    res.redirect(returnTo);
};

export { processAddVolunteer, processRemoveVolunteer };
