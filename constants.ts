
import { Employee, Session, SessionStatus } from './types';
import { generateAdamSessions } from './utils';

// Helper to quickly generate basic stats for other employees
const generateSimpleSessions = (count: number, completed: number, noShow: number): Session[] => {
    const sessions: Session[] = [];
    const scheduled = count - completed - noShow;
    
    for (let i = 1; i <= completed; i++) sessions.push({ id: `c-${i}`, number: i, date: '2023-01-01', status: SessionStatus.COMPLETED });
    for (let i = 1; i <= noShow; i++) sessions.push({ id: `n-${i}`, number: completed + i, date: '2023-06-01', status: SessionStatus.NO_SHOW });
    for (let i = 1; i <= scheduled; i++) sessions.push({ id: `s-${i}`, number: completed + noShow + i, date: '2024-05-01', status: SessionStatus.SCHEDULED });
    
    return sessions;
}

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: '1',
    name: 'Adam Pintar',
    program: 'GROW',
    sessions: generateAdamSessions(),
    totalSessions: 75,
    completedSessions: 61,
    noShows: 10,
    scheduledSessions: 4,
  },
  {
    id: '2',
    name: 'Kylie Kinder',
    program: 'GROW',
    sessions: generateSimpleSessions(42, 16, 15),
    totalSessions: 42,
    completedSessions: 16,
    noShows: 15,
    scheduledSessions: 11,
  },
  {
    id: '3',
    name: 'Matt Guay',
    program: 'GROW',
    sessions: generateSimpleSessions(7, 7, 0),
    totalSessions: 7,
    completedSessions: 7,
    noShows: 0,
    scheduledSessions: 0,
  },
  {
    id: '4',
    name: 'Chad Bohm',
    program: 'GROW',
    sessions: generateSimpleSessions(44, 40, 4),
    totalSessions: 44,
    completedSessions: 40,
    noShows: 4,
    scheduledSessions: 0,
  },
  {
    id: '5',
    name: 'Kyle Winters',
    program: 'GROW',
    sessions: generateSimpleSessions(34, 31, 1),
    totalSessions: 34,
    completedSessions: 31,
    noShows: 1,
    scheduledSessions: 2,
  },
  {
    id: '6',
    name: 'Bryan Spisak',
    program: 'GROW',
    sessions: generateSimpleSessions(34, 31, 2),
    totalSessions: 34,
    completedSessions: 31,
    noShows: 2,
    scheduledSessions: 1,
  },
  {
    id: '7',
    name: 'Sarah McKinney',
    program: 'GROW',
    sessions: generateSimpleSessions(0, 0, 0),
    totalSessions: 0,
    completedSessions: 0,
    noShows: 0,
    scheduledSessions: 0,
  },
  {
    id: '8',
    name: 'Kerry Vick',
    program: 'GROW',
    sessions: generateSimpleSessions(2, 1, 0),
    totalSessions: 2,
    completedSessions: 1,
    noShows: 0,
    scheduledSessions: 1,
  },
];

export const SAMPLE_SURVEY_CSV = `#,What is your first name?,And your last name?,What company do you work for?,What is your company email address?,What is your personal email address?,What is the best phone number to reach you?,What is your date of birth?,What is your current age?,Which of the following most accurately describe(s) your gender identity?,Other,Which of the following best describes your race/ethnicity?,Other,What time zone are you based in?,Other,Which of the following best describes your current role at your company?,Other,How many years of experience do you have in your profession,How long have you been with your current company?,Have you ever worked with a personal or professional coach before?,Did you enjoy the experience or find it to be helpful?,Weekdays -- Morning,Weekdays -- Afternoon,Weekdays -- Evening,Weekends,How satisfied are you with your current role and work environment?,How productive do you feel at work?,How well are you able to balance personal and professional demands?,How motivated and energized do you feel about the work you do daily?,How would you rate your feeling of inclusion and belonging at your organization?,Accountablity,Adaptability,Analysis,Building Relationships,Creativity,Communication,Decisiveness,Driving Results,Emotional Intelligence,Empathy,Focus,Humility,Integrity,Inspiring Others,Management,Passion,Problem Solving,Resilience,Self Assurance,Strategic Thinking,Other,Effective Communication,Persuasion and Influence,Adaptability and Resilience,Strategic Thinking,Emotional Intelligence,Building Relationships at Work,Self Confidence & Imposter Syndrome,Delegation and Accountability,Giving & Receiving Feedback,Effective Planning and Execution,Change Management,Time Management & Productivity,Active Listening,Articulating Ideas Clearly,Nonverbal Communication,Conflict Resolution,Communication in Teams,Digital Communication,Building Rapport and Relationships,Developing a Strategic Mindset,Strategic Decision-Making,Aligning Strategy with Execution,Collaborative Strategic Thinking,Innovative Strategic Thinking,Personal Strategic Leadership,Strategic Communication,Assessing Your Delegation Style,Effective Delegation Techniques,Setting Clear Expectations,Monitoring and Providing Feedback,Building Accountability,Handling Challenges in Delegation,Developing Delegation Skills,Developing a Feedback Mindset,Giving Effective Feedback,Receiving Feedback Gracefully,Integrating Feedback in Daily Routines,Handling Difficult Feedback,Developing Feedback Skills,Feedback in Team Dynamics,Is there anything else you'd like to work on with your coach personally or professionally?,"Are there any elements of identity, life experience, or areas of expertise you want us to consider when matching you with a Boon Coach?",I am able to adapt when changes occur,I can deal with whatever comes my way,I try to see the humorous side of things when I am faced with problems,Having to cope with stress can make me stronger,"I tend to bounce back after illness, injury or other hardships","I believe I can achieve my goals, even if there are obstacles","Under pressure, I stay focused and think clearly",I am not easily discouraged by failure,I think of myself as a strong person when dealing with life’s challenges and difficulties,"I am able to handle unpleasant or painful feelings like sadness, fear, and anger","*Informed Consent*

_1) Standards and Expectations_ 

A. Coach agrees to maintain professional ethical and standards of behavior and to comply with applicable laws and regulations when providing coaching services to Client. 

B. Client is solely responsible for creating and implementing his/her/their own physical, mental and emotional well-being, decisions, choices, actions and results arising out of or resulting from the coaching relationship and his/her/their coaching calls and interactions with the Coach. As such, the Client agrees that the Coach is not and will not be liable or responsible for any actions or inaction, or for any direct or indirect result of any services provided by the Coach. Client understands coaching is not therapy or mental health care and does not substitute for therapy if needed, and does not prevent, cure, or treat any mental disorder or medical disease. 

C. Client further acknowledges that he/she/they may terminate or discontinue the coaching relationship at any time. 

D. Client acknowledges that coaching is a comprehensive process that may involve different areas of his or her life, including work, finances, health, relationships, education and recreation. The Client agrees that deciding how to handle these issues, incorporate coaching principles into those areas and implementing choices is exclusively the Client’s responsibility. 

E. Client acknowledges that coaching does not involve the diagnosis or treatment of mental disorders as defined by the American Psychiatric Association and that coaching is not to be used as a substitute for counseling, psychotherapy, psychoanalysis, mental health care, substance abuse treatment, or other professional advice by legal, medical or other qualified professionals and that it is the Client’s exclusive responsibility to seek such independent professional guidance as needed. If Client is currently under the care of a mental health professional, it is recommended that the Client promptly inform the mental health care provider of the nature and extent of the coaching relationship agreed upon by the Client and the Coach. Client acknowledges and agrees that Coach does not and will not provide mental health services or medical services of any kind. 

F. The Client understands that in order to enhance the coaching relationship, the Client agrees to communicate honestly, be open to feedback and assistance and to create the time and energy to participate fully in the program. 

_2) Confidentiality_ 

A. This coaching relationship, as well as all information (documented or verbal) that the Client shares with the Coach as part of this relationship, is bound by applicable principles of confidentiality. However, please be aware that the Coach-Client relationship is not considered a legally confidential relationship (like the medical and legal professions) and thus communications are not subject to the protection of any legally recognized privilege. The Coach agrees not to disclose any personal information provided by the Client without the Client’s written consent except as indicated below.

*Confidential Information does not include information that:*
(a) was in the Coach’s possession prior to its being furnished by the Client;
(b) is generally known to the public or in the Client’s industry;
(c) is obtained by the Coach from a third party, without breach of any obligation to the Client;
(d) is independently developed by the Coach without use of or reference to the Client’s confidential information;
(e) the Coach is required by statute, lawfully issued subpoena, or by court order to disclose;
(f) is disclosed to the Coach and as a result of such disclosure the Coach reasonably believes there to be an imminent or likely risk of danger or harm to the Client or others; and
(g) involves illegal activity. 

The Client also acknowledges their continuing obligation to raise any confidentiality questions or concerns with the Coach in a timely manner. 

B. Data Collection and Use: 
1. *Personal Information on Usage and Sessions:* Boon collects and shares data on who is using Boon's services and the number of sessions they have attended with the Client's employer.
2. *Aggregate Information on Coaching Themes and Progress:* Information on session themes, progress and outcomes is collected and shared in aggregate form only. This aggregate data may be used to demonstrate overall usage and effectiveness of the coaching program to the Client's employer. Individual session details and personal information related to themes and progress will remain strictly confidential and will not be shared at the individual employee level without express written consent from the Client.

All personal client information will be kept strictly confidential in accordance with this agreement.

_3) Limited Liability_ 
Except as expressly provided in this Agreement, Boon and Coach make no guarantees, representations or warranties of any kind or nature, express or implied with respect to the coaching services negotiated, agreed upon and rendered. In no event shall Boon Health or Coach be liable to the Client for any indirect, consequential or special damages. Notwithstanding any damages that the Client may incur, the Coach’s entire liability under this Agreement, and the Client’s exclusive remedy, shall be limited to the amount actually paid to Boon Health.

_4) Texting Opt-In_
By submitting this form, you agree to receive text message reminders to book your coaching sessions, and for other Boon-related announcements.",company_name,Score,Response Type,Start Date (UTC),Stage Date (UTC),Submit Date (UTC),Network ID,Tags,Ending
ox4570wzbbtc9pt50jox4e4pltl1fc2z,Thomas,Zeidell,W&P Management,tzeidell@wandpmanagement.com,tomzeidell@gmail.com,'+15862560307,1987-04-24T00:00:00.000Z,35-44,Male,,White or Caucasian,,Eastern Standard Time,,Individual Contributor,,3-4,3-5 Years,0,,,Weekdays -- Afternoon,,,10,9,10,9,10,Accountablity,Adaptability,,,,,,,,,,,Integrity,,,,,,,,,Excelling,Mastering,Excelling,Excelling,Mastering,Mastering,Applying,Excelling,Mastering,Excelling,Excelling,Excelling,,,,,Communication in Teams,,,,,Aligning Strategy with Execution,,,,,,,,,,,Developing Delegation Skills,,,,Integrating Feedback in Daily Routines,,,,,None at the moment.,2,3,2,2,4,3,4,4,3,3,1,W&P Management October 2025,30.00,completed,2025-10-21 20:37:08,,2025-10-21 20:57:18,2ba8734127,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
7zfcqegv9xi5zkdqffx7zf94nrp0b73j,Steve,Filus,W&P Management,sfilus@wandpmanagement.com,filus.stephen@gmail.com,'+15863376058,1988-08-01T00:00:00.000Z,35-44,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,10+,3-5 Years,0,,Weekdays -- Morning,,,,5,7,7,6,6,Accountablity,,Analysis,,,,,,,,,,,,,,Problem Solving,,,,,Applying,Applying,Applying,Applying,Applying,Growing,Applying,Growing,Growing,Applying,Applying,Applying,,Articulating Ideas Clearly,,,Communication in Teams,,,Developing a Strategic Mindset,,,,,,Strategic Communication,,Effective Delegation Techniques,,,,,Developing Delegation Skills,,Giving Effective Feedback,,,,,,Effective coaching of team members,I am a software engineer with 15 years of experience working with various team sizes. 6 of those years have been as a team lead/manager,3,4,2,3,4,4,3,3,3,3,1,W&P Management October 2025,32.00,completed,2025-10-20 16:34:56,,2025-10-20 17:12:31,15fa27ee62,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
cyrzgywfthnu6a9picyrzk7soaeixo7l,Jamiel,Garvin,WP Management,jgarvin@weingartz.com,jxsgarvin0825@gmail.com,'+13139898232,1984-10-15T00:00:00.000Z,35-44,Female,,Black or African American,,Eastern Standard Time,,,Team Lead,10+,5-7 Years,0,,,,Weekdays -- Evening,,7,9,7,8,7,,Adaptability,,,,Communication,,,,,,,Integrity,,,,,,,,,Excelling,Excelling,Mastering,Excelling,Applying,Applying,Excelling,Applying,Applying,Excelling,Applying,Applying,Active Listening,Articulating Ideas Clearly,Nonverbal Communication,Conflict Resolution,Communication in Teams,Digital Communication,Building Rapport and Relationships,Developing a Strategic Mindset,Strategic Decision-Making,Aligning Strategy with Execution,Collaborative Strategic Thinking,Innovative Strategic Thinking,Personal Strategic Leadership,Strategic Communication,Assessing Your Delegation Style,Effective Delegation Techniques,Setting Clear Expectations,Monitoring and Providing Feedback,Building Accountability,Handling Challenges in Delegation,Developing Delegation Skills,Developing a Feedback Mindset,Giving Effective Feedback,Receiving Feedback Gracefully,Integrating Feedback in Daily Routines,Handling Difficult Feedback,Developing Feedback Skills,Feedback in Team Dynamics,"Professionally, I would like to strength my ability to solve problems more efficiently.",Not applicable,4,4,3,4,3,3,3,3,4,3,1,xxxxx,34.00,completed,2025-10-20 13:01:53,,2025-10-20 13:12:08,48a9fc3a51,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
6k53hracgqf8fbkr34mdu6k53hracsw2,Daniel,Hobbs,BW Retail Solutions,daniel.hobbs@bwretail.com,hobbs5422@gmail.com,'+15198419827,1998-06-26T00:00:00.000Z,25-34,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,3-4,7-10 Years,0,,Weekdays -- Morning,Weekdays -- Afternoon,,,8,9,8,7,9,Accountablity,,,,,,,,Emotional Intelligence,,,,,,,,,,,Strategic Thinking,,Excelling,Excelling,Mastering,Excelling,Excelling,Mastering,Excelling,Applying,Applying,Excelling,Applying,Mastering,Active Listening,,Nonverbal Communication,Conflict Resolution,,,,Developing a Strategic Mindset,,,,Innovative Strategic Thinking,,Strategic Communication,Assessing Your Delegation Style,Effective Delegation Techniques,,Monitoring and Providing Feedback,Building Accountability,Handling Challenges in Delegation,Developing Delegation Skills,,Giving Effective Feedback,,Integrating Feedback in Daily Routines,,,,,"I am very passionate about sports and coaching, so someone with an understanding of this might be helpful.",3,4,2,3,3,4,3,3,2,3,1,W&P Management October 2025,30.00,completed,2025-10-20 12:17:31,,2025-10-20 12:26:59,4d55f6227e,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
udux5x01xkhrcod22opudux5xhi3zfyo,Brian,Bonscour,Weingartz,bbonscour@weingartz.com,bbonscour@yahoo.com,'+12487898232,1978-12-07T00:00:00.000Z,45-54,Male,,White or Caucasian,,Eastern Standard Time,,,Operational lead,3-4,3-5 Years,1,1,,,Weekdays -- Evening,,8,9,7,9,9,Accountablity,,,Building Relationships,,,,,,,,,,,,Passion,,,,,,Excelling,Applying,Excelling,Excelling,Excelling,Excelling,Excelling,Mastering,Excelling,Applying,Growing,Applying,,,,Conflict Resolution,Communication in Teams,,,,Strategic Decision-Making,,,,Personal Strategic Leadership,Strategic Communication,,Effective Delegation Techniques,Setting Clear Expectations,,Building Accountability,Handling Challenges in Delegation,,,Giving Effective Feedback,,Integrating Feedback in Daily Routines,Handling Difficult Feedback,Developing Feedback Skills,Feedback in Team Dynamics,"Personal growth techniques, that can help me grow with in myself and with the company",Yes but I will share when I feel comfortable,3,3,2,3,4,3,3,3,3,3,1,xxxxx,30.00,completed,2025-10-18 15:19:56,,2025-10-18 15:33:33,48a9fc3a51,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
nln38l8lcrk600jui0yydnln38l8z7e5,Kirk,Brain,W&P Management,kbrain@wandpmanagement.com,kirkbrain@hotmail.com,'+18103947835,1977-06-30T00:00:00.000Z,45-54,Male,,White or Caucasian,,Eastern Standard Time,,Director,,10+,3-5 Years,0,,Weekdays -- Morning,,,,10,10,10,10,10,,Adaptability,,,,,,,,,,,Integrity,,,,,,,Strategic Thinking,,Applying,Applying,Excelling,Mastering,Excelling,Excelling,Excelling,Excelling,Applying,Mastering,Excelling,Mastering,,Articulating Ideas Clearly,,Conflict Resolution,,,,,,,,Innovative Strategic Thinking,Personal Strategic Leadership,,Assessing Your Delegation Style,,,,,Handling Challenges in Delegation,Developing Delegation Skills,,,,,Handling Difficult Feedback,,Feedback in Team Dynamics,Providing growth within a small but highly effective team.,,4,4,2,3,4,4,4,3,3,3,1,W&P Management October 2025,34.00,completed,2025-10-17 18:29:06,,2025-10-17 19:29:47,8c413afe3d,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
g609cj1539ftbftug9g609cj1s7982r5,Stephen,Stubbs,Power Equipment Distributors,sstubbs@powereqp.com,stubbsusa@gmail.com,'+14042819519,1977-09-16T00:00:00.000Z,45-54,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,10+,3-5 Years,0,,Weekdays -- Morning,,Weekdays -- Evening,,10,8,10,10,10,,,,,,,,,,,,Humility,Integrity,,,,,Resilience,,,,Excelling,Applying,Excelling,Growing,Growing,Growing,Applying,Excelling,Excelling,Applying,Growing,Applying,Active Listening,Articulating Ideas Clearly,,Conflict Resolution,,,,Developing a Strategic Mindset,,Aligning Strategy with Execution,,,Personal Strategic Leadership,,Assessing Your Delegation Style,Effective Delegation Techniques,,,Building Accountability,Handling Challenges in Delegation,,Developing a Feedback Mindset,,Receiving Feedback Gracefully,,Handling Difficult Feedback,,,Best ways to create a team atmosphere.,Great communicator and great at conflict resolution,4,3,2,1,3,4,3,3,2,2,1,W&P Management October 2025,27.00,completed,2025-10-17 18:23:15,,2025-10-17 18:34:04,7f78f7ac1b,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
pup0a1mvl2f8clnpup0rn4nd3c5766n8,Collin,Grand,BW Retail Solutions,collin.grand@bwretail.com,collin.grand96@gmail.com,'+15862432684,1996-04-20T00:00:00.000Z,25-34,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,7-9,7-10 Years,0,,Weekdays -- Morning,Weekdays -- Afternoon,,,7,9,3,7,5,,,,,,Communication,,,,,,,Integrity,,,,Problem Solving,,,,,Excelling,Applying,Excelling,Excelling,Excelling,Excelling,Growing,Applying,Applying,Applying,Excelling,Excelling,Active Listening,Articulating Ideas Clearly,Nonverbal Communication,Conflict Resolution,Communication in Teams,Digital Communication,Building Rapport and Relationships,Developing a Strategic Mindset,,Aligning Strategy with Execution,Collaborative Strategic Thinking,,Personal Strategic Leadership,Strategic Communication,Assessing Your Delegation Style,Effective Delegation Techniques,Setting Clear Expectations,Monitoring and Providing Feedback,Building Accountability,Handling Challenges in Delegation,Developing Delegation Skills,Developing a Feedback Mindset,Giving Effective Feedback,Receiving Feedback Gracefully,Integrating Feedback in Daily Routines,Handling Difficult Feedback,Developing Feedback Skills,Feedback in Team Dynamics,Building a professional relationship with my manager,"I have a martial arts and military background. I speak very direct. As a result, this can be perceived as arrogant, when in reality I struggle with confidence and believe overcompensating for that struggle is what comes across as arrogant",3,3,2,4,3,4,2,2,2,3,1,W&P Management October 2025,28.00,completed,2025-10-17 18:20:09,,2025-10-17 18:43:42,00383d56aa,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
02m6kussl5lyvr9obdjb2u02m6kuab4w,Jay,LeBlanc,BW Retail Solutions,jay.leblanc@bwretail.com,jleblanc6701@gmail.com,'+15866306701,1991-06-17T00:00:00.000Z,25-34,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,3-4,3-5 Years,0,,Weekdays -- Morning,,,,8,9,6,7,8,,,,Building Relationships,,,,,,,,,,Inspiring Others,,,Problem Solving,,,,,Applying,Excelling,Excelling,Applying,Growing,Excelling,Growing,Growing,Applying,Growing,Excelling,Applying,,Articulating Ideas Clearly,,Conflict Resolution,Communication in Teams,,,Developing a Strategic Mindset,Strategic Decision-Making,Aligning Strategy with Execution,,,Personal Strategic Leadership,,Assessing Your Delegation Style,Effective Delegation Techniques,Setting Clear Expectations,Monitoring and Providing Feedback,Building Accountability,Handling Challenges in Delegation,Developing Delegation Skills,Developing a Feedback Mindset,Giving Effective Feedback,,Integrating Feedback in Daily Routines,Handling Difficult Feedback,Developing Feedback Skills,Feedback in Team Dynamics,"I would love to work on removing my emotions from my decision making.
I would like to be more forward thinking and become more Proactive vs Reactive. 
I would like to work on being better at communicating feedback to my employees
I want to become more organized and have set plans/goals for short term and long term tasks",My faith is very important to me,3,3,1,2,3,4,3,2,3,2,1,W&P Management October 2025,26.00,completed,2025-10-17 18:19:35,,2025-10-17 18:32:42,00383d56aa,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
c4q2a37ob1pkey8s12o7rkey8sbqlmad,Eric,Hernandez,Weingartz,ehernandez@weingartz.com,erichernandez12@gmail.com,'+15173751946,1983-07-09T00:00:00.000Z,35-44,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,0-2,10+ Years,0,,Weekdays -- Morning,,,,9,8,6,9,10,,Adaptability,,,,,,,,,,,Integrity,,,,Problem Solving,,,,,Growing,Applying,Mastering,Applying,Excelling,Applying,Applying,Growing,Mastering,Applying,Mastering,Learning,,Articulating Ideas Clearly,,Conflict Resolution,Communication in Teams,Digital Communication,,,,Aligning Strategy with Execution,Collaborative Strategic Thinking,,,,Assessing Your Delegation Style,,,Monitoring and Providing Feedback,,,Developing Delegation Skills,,,Receiving Feedback Gracefully,,Handling Difficult Feedback,,Feedback in Team Dynamics,"Time management , delegation, and group speaking.  I am comfortable talking to anyone individually but talking to a group still gives me trouble.",I would like a Boon who has worked in person and remotely with their team.,4,4,3,3,4,4,3,3,4,4,1,xxxxx,36.00,completed,2025-10-17 18:19:21,,2025-10-17 18:45:41,560d6ae75c,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
tx4aahfjb8bo4e0ttxotx4and7tra7uk,Katie,Leo,W&P Management,kleo@wandpmanagement.com,katie_mason05@yahoo.com,'+15862552552,1984-05-22T00:00:00.000Z,35-44,Female,,White or Caucasian,,Eastern Standard Time,,Manager,,0-2,1-2 Years,0,,Weekdays -- Morning,Weekdays -- Afternoon,,,9,8,9,8,9,Accountablity,,,Building Relationships,,Communication,,,,,,,,,,,,,,,,Excelling,Applying,Applying,Applying,Growing,Excelling,Excelling,Excelling,Applying,Applying,Applying,Excelling,Active Listening,,,Conflict Resolution,,,,,Strategic Decision-Making,Aligning Strategy with Execution,Collaborative Strategic Thinking,,,,Assessing Your Delegation Style,Effective Delegation Techniques,,Monitoring and Providing Feedback,,,,,,Receiving Feedback Gracefully,,Handling Difficult Feedback,Developing Feedback Skills,,Emotional intelligence,,3,2,2,2,4,4,3,1,3,3,1,xxxxx,27.00,completed,2025-10-17 18:18:56,,2025-10-17 18:27:44,48a9fc3a51,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
3oxvvi3xdiazokwwj53oxvhbk5ls327o,Katie,Feher,BW Retail Solutions,katie.feher@bwretail.com,kmfeher@gmail.com,'+13132058462,1988-07-19T00:00:00.000Z,35-44,Female,,White or Caucasian,,Eastern Standard Time,,Director,,3-4,3-5 Years,1,0,Weekdays -- Morning,,,,7,7,8,5,7,,,,,Creativity,,,,,,,,,,,Passion,Problem Solving,,,,,Growing,Learning,Applying,Growing,Growing,Applying,Learning,Applying,Applying,Learning,Applying,Growing,,Articulating Ideas Clearly,Nonverbal Communication,,Communication in Teams,Digital Communication,Building Rapport and Relationships,,Strategic Decision-Making,Aligning Strategy with Execution,Collaborative Strategic Thinking,,Personal Strategic Leadership,,,Effective Delegation Techniques,Setting Clear Expectations,,Building Accountability,,Developing Delegation Skills,,Giving Effective Feedback,,,,,Feedback in Team Dynamics,"I am at a cross-roads, where I am transitioning to new responsibilities that I get to define. I need to make sure my current team is resilient and resourceful. I also need to develop skills around time-management and prioritization - I've defined high-level tasks, but I am not sure what to do next in order to put changes in motion.",,3,2,3,2,3,2,3,4,3,2,1,W&P Management October 2025,27.00,completed,2025-10-17 18:18:48,,2025-10-17 18:32:28,369a5953e3,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"
0ymwj3olex3dfic4d0ymwavq8znfzeis,Jeff,Nagy,BW Retail / W&P Management,jeff.nagy@bwretail.com,jeffreynagy98@gmail.com,'+15195004232,1979-02-20T00:00:00.000Z,45-54,Male,,White or Caucasian,,Eastern Standard Time,,Manager,,10+,7-10 Years,1,1,,Weekdays -- Afternoon,,,8,9,8,7,7,,,Analysis,,,,,Driving Results,,,Focus,,,,,,,,,,,Growing,Applying,Applying,Applying,Applying,Growing,Applying,Excelling,Growing,Excelling,Growing,Mastering,,Articulating Ideas Clearly,,,,,,,,Aligning Strategy with Execution,,,,,,,Setting Clear Expectations,Monitoring and Providing Feedback,Building Accountability,,,,Giving Effective Feedback,,Integrating Feedback in Daily Routines,,Developing Feedback Skills,,,,3,3,1,2,4,3,3,3,3,2,1,W&P Management October 2025,27.00,completed,2025-10-17 18:18:21,,2025-10-17 18:24:11,4d55f6227e,,"Thanks for filling out our welcome survey, {{field:7b8c2c13cf9e115f}}! We are processing your results and will be in touch soon via email with two Boon coaching options that are the best fit for you. Look out for an email from _*hello@boon-health.com*_.

In the meantime, come check out our website below!"`;
