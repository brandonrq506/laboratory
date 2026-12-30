# Product

What Laboratory is for, how it is used and what it does today. Use it to judge whether a feature belongs. Capitalized terms are defined in `GLOSSARY.md`.

## Purpose

Laboratory gives the user a **north** for the day: they plan it as an ordered list of Tasks, follow the list one Task at a time, and end the day with proof of what they did.

It does three jobs, most important first:

1. **North.** At any moment, the user knows what to do next, and that the rest of the day still fits. Their time goes to what they chose, not to something less important. Seeing that breakfast, lunch, work and the gym all fit is what makes them happen.
2. **Pace.** Each Task is a **time box**. Without one, something that deserved 30 minutes can take hours; with one, the limit creates the urgency to finish. The user knows whether they are ahead or behind, and feels encouraged to catch up.
3. **Proof.** At the end of the day, the user can see the effort they put in and where the time went.

## Why it exists

It started with days lost to drifting: many responsibilities, a vague idea of what to do, and realizing two days later how much more could have been done. Each concept answers something learned while tracking by hand, first in a notes app and then in a spreadsheet:

- **Most of a day repeats, and has a best order.** Washing the dishes right after breakfast is easy; finding them dirty when it is time to cook lunch makes lunch harder. That is why there are Activities, and Routines that keep their order.
- **Unproductive time has to be recorded too.** Otherwise the day doesn't add up. Procrastinating is an Activity like any other.
- **Time needs a kind.** The user wants to compare productive time with chores and procrastination. That is why there are Categories.
- **Typing times by hand is tiring and causes mistakes.** That is why a tap starts and stops a timer.

## Who it is for

People who want more structure in their day, and who are willing to open the app, plan and follow through. They want to see what they meant to do today, so that skipping something is a decision and not an accident.

Today its owner is the main user, and accounts are created by hand.

## How a day goes

1. **Plan**, in pieces and whenever there is a moment: the day before, in the morning or in the middle of the day. Add Routines for the parts that repeat and single Activities for the rest, put them in order, and check the Expected Starts to see that everything fits.
2. **Follow.** Start the first Task. One tap finishes it and starts the next.
3. **Adjust.** Plans change: put something urgent at the top, change a Task's minutes, drag, delete, or start something that was never planned.
4. **Look back.** See the minutes won or lost, fix a wrong time, and add what was not recorded.

A day is never fully planned, and that is fine. Days change and bring unexpected events, and at 9 or 10 PM people often have neither the time nor the wish to plan the next one. A break, laundry that needs folding or a slow start can't be scheduled, but the user still wants them recorded. Starting something unplanned matters as much as following the list.

It is used on both the phone and the computer, so every step has to work on both.

## How each concept is meant to be used

- **Routines are the building blocks of a day**, and the app's strongest part. They come in any size: getting up, breakfast, a whole morning of work, everything from the gym until bed. Small Routines and Activities combine into bigger ones. Routines are used every day but **set and forget**: the user goes through a discovery phase, correcting each one until it matches what really happens, and then rarely edits it. The screens for editing Routines matter most during that phase.
- **Categories are the dimensions for measuring time.** One user needs only Productive; another splits it into College and Work, or splits Procrastination into Phone and Video games, because they want to know the time spent on each. The user settles on a set early and rarely touches it again, and every new Activity fits one of them. Their value is in what they reveal, not in managing them.
- **Activities are what the user does**, and a **Task is an Activity on a given date and time**, with its own note.

## Where users struggle

The best features make one of these easier:

- **They move on without telling the app.** Most big overruns are this, not slow work: the user started something else and didn't unlock the phone or the computer to say so, or forgot the timer was running. Only the Focus Screen tells them that the time is up, and it has to be open.
- **Timing takes energy.** The user has to remember to do it, every time. On low-energy days they forget or want nothing to do with the app, and an emergency fits none of their Activities. The record of the day has holes, and leaving them is fine. A hole is only the space between two Tasks: starting late or going to bed early isn't missing time.
- **The plan can't hold a time.** Most days have a meeting, an appointment or a target, and being on time for it is how the user knows the plan is going as expected. Today they work it out by hand.
- **Evenings slip.** At night the user sometimes stops recording and rests, and later wishes they had used the time better.
- **Unusual days break the plan.** On a trip, other people decide when breakfast is, and the usual Routines don't apply.
- **Falling behind is discouraging.** The user needs a reason to catch up, or a clear view of what they are giving up.

## Does a feature fit?

A feature fits when every answer is yes:

1. **Does it serve north, pace or proof?** Name which one, and the step of the day where the user meets it.
2. **Does the day take the same effort to run, or less?** Planning and looking back can afford a few more taps. Following can't.
3. **Does the user stay in charge?** The app may show that lunch usually takes longer than expected. The user decides whether to change its Expected Time.
4. **Does the past stay as it was?** Changing a Routine, or the Expected Time of an Activity, never changes the Tasks already created from it.
5. **Does it take the user and the day as they are?** It still helps someone who planned nothing and whose day changed twice. It never asks for a whole day's plan, locks Activities or Routines in, or teaches a habit the user didn't ask for. Most past proposals failed here.
6. **Is it honest about lost time?** The plan assumed each Task would take a certain time, so taking longer is a setback, even when it couldn't be avoided or the reason was a good one. The app always shows it, so the user can speed up or knowingly accept it. It encourages; it doesn't hide or excuse.

### What it is not

- **A to-do list.** It holds what the user will spend time on in a given day, in order. It doesn't collect things to do someday, and it has no goals, due dates or subtasks (#1680).
- **A reminder.** The user comes to the app; it doesn't call them back to start something. Telling them that the time of the Task already running is up does fit, and is wanted: ideally with a sound, and a notification when the app isn't open.

## What it does today

### Timer: the home page, for today

- Start any Activity right away, picking one of its Duration Options if its time changes, or stop the Task in progress. Only one runs at a time.
- See the time elapsed or remaining, which turns red when the Task is late, and the Expected Time under its name.
- Open the Focus Screen, a full-screen view of the Task in progress that keeps the phone's screen on, shows the minutes left, and beeps twice when time is up. Finish the Task there, or start the next one.
- See the Scheduled Tasks in order with their Expected Starts, which move as the day does. Tasks from the same Routine are grouped, and can be expanded, moved or deleted together.
- Start a Scheduled Task with one tap, which also finishes the one in progress.
- Drag, edit, delete or move a Scheduled Task to another date.
- See today's Completed Tasks with their Performance Deltas, the Performance Summary and a Motivational Message. Add one by hand, or correct one, including its Expected Time when its Activity has Duration Options.

### Adding tasks: a pop-up on Timer and Scheduled

- Search Activities and Routines, and add several in a row, at the top or the bottom of the list.
- Pick one of the Duration Options for Activities whose time changes.
- Create a missing Activity without leaving.

### Scheduled: a future date

- Plan any future date, with Expected Starts counted from the Day Start or a Start Override.
- Reached by choosing a future date in History; it has no link of its own in the menu.

### History: a past date

- See the Completed Tasks and Net Delta of one day at a time. Add Tasks or correct them, as on Timer.

### Activities, Categories and Routines

- An Activity has a name, a Category and an Expected Time, or two to four Duration Options.
- A Category has a name and a color.
- A Routine is an ordered list of Activities and other Routines, and remembers the minutes of each Activity whose time changes. An optional start time shows when each item would begin.
- Routines can be hidden, for those used only in some seasons or inside other Routines.

### Notes and settings

- Any Task can have a note, such as what the work is about. Lists show the beginning of it.
- Settings hold the theme, elapsed or remaining time, the sidebar and the Day Windows.

### Limits to know before proposing

- **The original plan isn't kept.** A Scheduled Task that is deleted leaves no trace, so the app can't compare what was planned with what was done. One that is never started stays on the Timer list the next day.
- **A corrected Expected Time leaves no mark.** The user can change it after completing the Task, because a wrong pick would show minutes won or lost that never were. It also means a Task that ran over can be made to look on time, and the app doesn't show that it was changed.
- **Categories only add color for now.** There are no totals per Category, Activity, week or month, so the app doesn't yet answer how much time went to each.
- **Routines combine only one level deep, on purpose.** A morning Routine that contains a breakfast Routine can't go inside a Friday Routine. Deeper levels would be hard to show clearly in the list of Scheduled Tasks, so this is unlikely to change.
- **A Task belongs to one day.** One still running at midnight ends at 11:59 PM.
- **Expected Starts can be out of date.** They are worked out again when the screen changes, not every minute (#1391). Tasks left from past days count in them too.
- **Day End is saved but not used yet.**
- **It is a web app that needs a connection.** It has no notifications yet, and its only sound is the two beeps of the Focus Screen, which has to be open on the screen. Reaching the user when it is closed or in the background needs notifications sent by the API at the right time (#1067), which is much more work.

## Tried and dropped

Propose one of these again only with a new reason:

- **Export to a spreadsheet** (#1920): unused once the app replaced the spreadsheet.
- **Percentage of time per Category** (#1920): removed because it wasn't reported well, and a half-baked feature is worse than none. The need is still there, and it is waiting for a better way to show it. #2014 is one proposal.
- **Emojis for performance** (#1916): replaced by minutes, which say how much was won or lost.
- **A maximum time and a second name for Activities** (#2006): more to fill in, and they changed almost nothing.
- **Deleting all Scheduled Tasks at once** (#1028): deleting them one by one became easy enough.
- **A play button on Routines** (#1397): it was not a good idea.
- **Not counting minutes won or lost for Activities whose time changes** (#2008): it would hide that the plan slipped. See question 6 above.

## Before proposing a feature

Search the tickets, open and closed: `gh issue list --state all --search "<topic>"`. Many ideas are already written down, with the reasoning.
