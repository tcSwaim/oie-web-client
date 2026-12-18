import { test, expect } from './base.js';
import { mockEngine } from './mock.js';

/*
 * Channels and Dashboard group views start with every group COLLAPSED. The rest
 * of the suite opts out (base.ts `groupsStart: 'expanded'`) so its specs can click
 * channel rows directly; this spec checks the real default.
 */
test.use({ groupsStart: 'collapsed' });

// "Demo Group" owns c-started; c-stopped falls into [Default Group].
const GROUPS_FIXTURE = {
    'GET /channelgroups': {
        list: {
            channelGroup: [
                {
                    '@version': '4.6.0', id: 'g-1', name: 'Demo Group', revision: 1,
                    description: 'A demo channel group',
                    channels: { channel: [{ id: 'c-started' }] }
                }
            ]
        }
    }
};

const started = (page: any) => page.getByText('Demo Started', { exact: true });
const stopped = (page: any) => page.getByText('Demo Stopped', { exact: true });

test.describe('groups start collapsed', () => {
    test.beforeEach(async ({ page }) => {
        await mockEngine(page, GROUPS_FIXTURE);
    });

    test('Channels: groups load collapsed; a twisty and Expand/Collapse All open and close them', async ({ page }) => {
        await page.goto('/');
        await page.getByRole('button', { name: 'Channels', exact: true }).click();
        await expect(page).toHaveURL(/\/channels/);

        // Group rows show, their channels don't.
        const demoGroupRow = page.getByRole('row', { name: /\[Demo Group\]/ });
        await expect(demoGroupRow).toBeVisible();
        await expect(page.getByRole('row', { name: /\[Default Group\]/ })).toBeVisible();
        await expect(started(page)).toHaveCount(0);
        await expect(stopped(page)).toHaveCount(0);

        // The twisty opens just that group.
        await demoGroupRow.locator('.twisty').click();
        await expect(started(page)).toBeVisible();
        await expect(stopped(page)).toHaveCount(0);

        await page.getByRole('button', { name: 'Expand All Groups', exact: true }).click();
        await expect(started(page)).toBeVisible();
        await expect(stopped(page)).toBeVisible();

        await page.getByRole('button', { name: 'Collapse All Groups', exact: true }).click();
        await expect(started(page)).toHaveCount(0);
        await expect(stopped(page)).toHaveCount(0);
    });

    test('Dashboard: groups load collapsed; Expand/Collapse All open and close them', async ({ page }) => {
        await page.goto('/dashboard');
        await expect(page.locator('.shell')).toBeVisible();

        await expect(page.getByRole('row', { name: /Demo Group/ }).first()).toBeVisible();
        await expect(started(page)).toHaveCount(0);
        await expect(stopped(page)).toHaveCount(0);

        await page.getByRole('button', { name: 'Expand All Groups', exact: true }).click();
        await expect(started(page)).toBeVisible();
        await expect(stopped(page)).toBeVisible();

        await page.getByRole('button', { name: 'Collapse All Groups', exact: true }).click();
        await expect(started(page)).toHaveCount(0);
        await expect(stopped(page)).toHaveCount(0);
    });
});
