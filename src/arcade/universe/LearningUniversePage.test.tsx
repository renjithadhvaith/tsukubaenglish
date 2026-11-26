import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LearningUniversePage } from './LearningUniversePage';

afterEach(() => {
  cleanup();
  window.location.hash = '';
});

describe('🌌 Tsukuba Learning Universe & 🔬 Hidden English — UI & Navigation', () => {
  it('renders all 7 grades (Grades 3–9) in Level 1 and drills down cleanly through Grade -> Unit -> Skill -> Real Game Route', () => {
    render(<LearningUniversePage />);

    // Level 1: All 7 Grade Islands visible
    expect(screen.getByTestId('lu-level-all-grades')).toBeInTheDocument();
    for (const gid of ['g3', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9']) {
      expect(screen.getByTestId(`lu-grade-island-${gid}`)).toBeInTheDocument();
    }

    // Level 2: Zoom into Grade 3
    fireEvent.click(screen.getByTestId('lu-grade-island-g3'));
    expect(screen.getByTestId('lu-level-grade')).toBeInTheDocument();
    expect(screen.getByTestId('lu-unit-card-g3-u3')).toBeInTheDocument();

    // Level 3: Zoom into Grade 3 Unit 3 ("How many?")
    fireEvent.click(screen.getByTestId('lu-unit-card-g3-u3'));
    expect(screen.getByTestId('lu-level-unit')).toBeInTheDocument();
    expect(screen.getByTestId('lu-level-launch')).toBeInTheDocument();
    expect(screen.getByTestId('lu-launch-g3howmany')).toBeInTheDocument();

    // Switch views (Curriculum Map & Skill Network) and confirm selection is preserved in breadcrumbs
    fireEvent.click(screen.getByTestId('lu-tab-map'));
    expect(screen.getByTestId('lu-view-map')).toBeInTheDocument();
    expect(screen.getByTestId('lu-coverage-disclaimer').textContent).toContain('Coverage ≠ Mastery');
    expect(screen.getByTestId('lu-breadcrumbs').textContent).toContain('How many?');

    fireEvent.click(screen.getByTestId('lu-tab-network'));
    expect(screen.getByTestId('lu-view-network')).toBeInTheDocument();

    // Level 4: Click a skill from Skill Network -> opens Skill Explorer
    fireEvent.click(screen.getByTestId('lu-net-skill-skill-singular-plural'));
    expect(screen.getByTestId('lu-level-skill')).toBeInTheDocument();
    expect(screen.getByTestId('lu-level-skill').textContent).toContain('Singular & Plural Forms');
  });

  it('supports searching, filtering, 6-step interactive mystery solving, Classroom Discussion mode, and unit navigation in Hidden English', () => {
    render(<LearningUniversePage initialView="microscope" />);
    expect(screen.getByTestId('lu-microscope-lab')).toBeInTheDocument();

    // Search for "hamburger"
    fireEvent.change(screen.getByTestId('lu-disc-search'), { target: { value: 'hamburger' } });
    expect(screen.getByTestId('lu-disc-card-mystery-hamburger')).toBeInTheDocument();

    // Open Mystery #1: The Hamburger
    fireEvent.click(screen.getByTestId('lu-disc-card-mystery-hamburger'));
    expect(screen.getByTestId('lu-discovery-detail')).toBeInTheDocument();
    expect(screen.getByTestId('lu-verdict-badge').textContent).toContain('changes meaning by context');

    // Step 2: Think & Predict
    fireEvent.click(screen.getByTestId('lu-think-opt-a'));
    expect(screen.getByTestId('lu-think-feedback')).toBeInTheDocument();
    // Step 4 logic opens automatically after thinking
    expect(screen.getByTestId('lu-logic-body')).toBeInTheDocument();

    // Step 3: Reveal Clue
    fireEvent.click(screen.getByTestId('lu-reveal-clue-btn'));
    expect(screen.getByTestId('lu-clue-text')).toBeInTheDocument();

    // Step 5: Test Transfer
    fireEvent.click(screen.getByTestId('lu-transfer-opt-t1'));
    expect(screen.getByTestId('lu-transfer-feedback')).toBeInTheDocument();

    // Classroom Discussion mode toggle
    fireEvent.click(screen.getByTestId('lu-disc-classroom-btn'));
    expect(screen.getByTestId('lu-classroom-prompt')).toBeInTheDocument();

    // Step 6: Navigate to linked real textbook unit (g6/u5)
    fireEvent.click(screen.getByTestId('lu-disc-unit-g6-u5'));
    expect(screen.getByTestId('lu-level-unit')).toBeInTheDocument();
    expect(screen.getByTestId('lu-level-unit').textContent).toContain('Where is it from?');
  });

  it('supports Teacher Curriculum Map filters, multi-skill rendering, progressive-disclosure evidence drawer, and Skill x Grade Matrix toggle', () => {
    render(<LearningUniversePage initialView="map" />);
    expect(screen.getByTestId('lu-view-map')).toBeInTheDocument();
    expect(screen.getByTestId('lu-map-unit-list')).toBeInTheDocument();

    // Filter by Mapping Status -> Needs review (should show g6/u9) & Partially mapped (should show g8/u0)
    fireEvent.change(screen.getByTestId('lu-filter-status'), { target: { value: 'needs_review' } });
    expect(screen.getByTestId('lu-map-unit-g6-u9')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('lu-filter-status'), { target: { value: 'partially_mapped' } });
    expect(screen.getByTestId('lu-map-unit-g8-u0')).toBeInTheDocument();

    // Reset and filter to Grade 5 + Hidden English only
    fireEvent.change(screen.getByTestId('lu-filter-status'), { target: { value: 'ALL' } });
    fireEvent.change(screen.getByTestId('lu-filter-grade'), { target: { value: 'g5' } });
    fireEvent.click(screen.getByTestId('lu-filter-hidden'));
    expect(screen.getByTestId('lu-map-unit-g5-u6')).toBeInTheDocument();

    // Click unit summary to expand progressive-disclosure Evidence Drawer
    const g5u6Summary = screen.getByTestId('lu-map-unit-g5-u6').querySelector('button');
    expect(g5u6Summary).toBeTruthy();
    fireEvent.click(g5u6Summary!);
    expect(screen.getByTestId('lu-map-evidence-g5-u6')).toBeInTheDocument();
    expect(screen.getByTestId('lu-map-evidence-g5-u6').textContent).toContain('At a restaurant');

    // Switch to compact Skill x Grade Matrix sub-view
    fireEvent.click(screen.getByTestId('lu-map-mode-matrix'));
    expect(screen.getByTestId('lu-map-matrix')).toBeInTheDocument();
  });

  it('supports Discovery Explorer category pills, Elementary/JHS explanation toggle, Drive provenance & Classroom Reveal in Hidden English', () => {
    render(<LearningUniversePage initialView="microscope" />);
    expect(screen.getByTestId('lu-disc-count').textContent).toContain('108');

    // Filter by Sound Secrets category
    fireEvent.click(screen.getByTestId('lu-cat-Sound Secrets'));
    expect(screen.getByTestId('lu-disc-card-mystery-ed-sounds-like-t')).toBeInTheDocument();

    // Open Drive-researched Mystery #30 (-ed sounds like t)
    fireEvent.click(screen.getByTestId('lu-disc-card-mystery-ed-sounds-like-t'));
    expect(screen.getByTestId('lu-discovery-detail')).toBeInTheDocument();

    // Classroom Discussion mode hides explanation until teacher clicks reveal
    fireEvent.click(screen.getByTestId('lu-disc-classroom-btn'));
    expect(screen.getByTestId('lu-classroom-reveal-btn')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('lu-classroom-reveal-btn'));
    expect(screen.getByTestId('lu-logic-body')).toBeInTheDocument();

    // Switch between Elementary and Junior High explanation levels
    fireEvent.click(screen.getByTestId('lu-level-elementary'));
    expect(screen.getByTestId('lu-elementary-text')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('lu-level-jhs'));
    expect(screen.getByTestId('lu-jhs-text')).toBeInTheDocument();

    // Traceable Drive research provenance is displayed separately from linguistic references
    expect(screen.getByTestId('lu-source-provenance').textContent).toContain('Phonological Awareness, Phonics-1');
  });
});
