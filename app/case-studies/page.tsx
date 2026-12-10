import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering case studies | solveD",
  description: "Explore M.V. Dharaneesh's CFD, POD-MLP, POD-PINN, DeepONet, numerical verification and solver integration work, with measured results and stated limits.",
};

const pdf = "/portfolio/mv-dharaneesh-engineering-portfolio.pdf";

export default function CaseStudies() {
  return (
    <main id="top">
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="solveD home">solve<span>D</span></a>
        <nav aria-label="Primary navigation"><a href="/#services">Services</a><a href="/case-studies" aria-current="page">Case studies</a><a href="/project-brief#intake">Project brief</a><a href="/#contact">Contact</a></nav>
      </header>

      <section className="section-shell portfolio-intro">
        <p className="kicker">Engineering portfolio</p>
        <h1>From simulation to usable engineering evidence.</h1>
        <p className="intro-copy">CFD studies, reduced-order prediction, numerical verification and practical tool integration. Four projects showing the methods, results and limits behind the work.</p>
        <p className="portfolio-byline">M.V. Dharaneesh · MTech Aerospace Engineering, Computational Mechanics · IIT Kanpur</p>
        <div className="portfolio-actions"><a className="primary-link" href={pdf} download>Download portfolio PDF</a><a className="text-link" href="/#contact">Discuss a related study</a></div>
        <p className="portfolio-note">Evidence reviewed 8 December 2026. Academic team projects and prototype development; results are specific to the stated datasets. Development used AI assistance.</p>
        <nav className="case-index" aria-label="Case study navigation"><a href="#naca0012">CFD + POD-MLP</a><a href="#physics-informed">POD-PINN + DeepONet</a><a href="#verification">Solver verification</a><a href="#tool-integration">Tool integration</a></nav>
      </section>

      <article id="naca0012" className="section-shell case-detail">
        <div className="case-heading"><p className="case-status">Saved CFD and surrogate evaluation</p><h2>NACA0012: CFD to fast field prediction</h2><p>Reuse a CFD database to screen operating conditions for a fixed airfoil.</p></div>
        <div className="case-columns"><div><h3>The engineering problem</h3><p>Repeated CFD solves are costly when Reynolds number and angle of attack change. This project used steady incompressible OpenFOAM <code>simpleFoam</code> with k-omega SST, then compressed velocity and pressure snapshots with POD and learned the coefficients with an MLP.</p></div><div><h3>What was built</h3><p>40 training cases and seven intermediate validation cases, spanning Re 2–6 million and −4° to 14°. A 192 × 128 sampling grid retained 24,468 fluid points. Four POD modes retained 99.9533% of training fluctuation energy; a 2–64–64–4 network reconstructed u, w and kinematic pressure.</p></div></div>
        <div className="metric-strip"><div><strong>6.20 ms</strong><span>Recorded in-memory field inference</span></div><div><strong>93.9 s</strong><span>Median recorded validation CFD solve</span></div><div><strong>0.02099</strong><span>Mean validation Cp RMSE</span></div></div>
        <p>Validation CL/CD RMSE: <strong>0.007383 / 0.0002088</strong>. These force predictions came from a separate companion regressor, not integration of the reconstructed fields. Metrics were checked against the saved seven-case CSV.</p>
        <div className="case-limit"><h3>Scope of the result</h3><p>The timings are archived measurements, not a matched-hardware, end-to-end speedup guarantee. Across seven held-out OpenFOAM cases (V01–V07), pooled relative L2 field errors were 0.843% for streamwise velocity, 1.622% for cross-flow velocity and 3.725% for kinematic pressure. High retained POD energy does not guarantee predictive accuracy. The tested scope is fixed-geometry interpolation against steady RANS; unseen geometry and independent experimental accuracy are not established.</p></div>
        <p className="case-value"><strong>Relevant project output:</strong> a compact surrogate, operating-point tables, field reconstruction and an error report to support screening before further CFD.</p>
      </article>

      <article id="physics-informed" className="section-shell case-detail">
        <div className="case-heading"><p className="case-status">Frozen checkpoint studies · Team research</p><h2>POD-PINN and DeepONet assessment</h2><p>Choose models using the field and aerodynamic quantities that matter to the decision.</p></div>
        <p>Model A adds continuity and momentum constraints to four reconstructed fields. S3_full also reconstructs k and omega and incorporates corrected SST residuals. The comparison below uses the same Cartesian fluid points for all three models.</p>
        <div className="portfolio-table-wrap" role="region" aria-label="Common-grid field error comparison" tabIndex={0}><table className="portfolio-table"><caption>Mean of seven N01–N07 case-wise relative L2 errors (%). Lower is better.</caption><thead><tr><th scope="col">Model</th><th scope="col">Streamwise u</th><th scope="col">Cross-flow w</th><th scope="col">Pressure p</th></tr></thead><tbody><tr><th scope="row">POD-MLP</th><td>0.731</td><td>3.790</td><td>4.899</td></tr><tr><th scope="row">POD-PINN A</th><td>0.395</td><td>1.170</td><td>1.342</td></tr><tr><th scope="row">S3_full</th><td>0.362</td><td>2.623</td><td>1.996</td></tr></tbody></table></div>
        <p>Model A improves all three fields relative to this baseline. S3_full has the lowest u error, but higher w and p errors than A. More physics terms did not produce uniformly better predictions.</p>
        <figure className="portfolio-figure"><img src="/portfolio/naca0012-velocity.png" width="1375" height="280" loading="lazy" alt="Model A at Re 3.3 million and 5 degrees: CFD streamwise velocity, predicted velocity and signed error, showing localized wake differences." /><figcaption>Existing N03 result: CFD and prediction share a colour scale; the signed-error panel has its own scale. This illustrates one case, while the table includes all seven.</figcaption></figure>
        <div className="case-columns"><div><h3>Field accuracy and force accuracy differ</h3><p>N01–N07 CL RMSE was 0.007798 / 0.009900 / 0.012960 for the baseline / A / S3; CD RMSE was 0.0003120 / 0.0017517 / 0.0014288. The baseline uses a separate force regressor, while A and S3 use wall-face integration. This is a workflow comparison.</p></div><div><h3>DeepONet: a separate team comparison</h3><p>The report credited to <strong>Aniket Shinde</strong> uses a branch/trunk network to predict rank-16 POD coefficients. Its latest data-only common-grid errors are u 0.297%, w 3.291%, p 2.670%. Reported native six-field mean error is 3.083%, with 3.942 ms median full-field inference on a single CPU thread.</p></div></div>
        <div className="case-limit"><h3>Comparison boundaries</h3><p>DeepONet training, rank and preprocessing differ, so its results are not an architecture-only ablation against A/S3. N01–N07 had prior archive exposure and are not a newly untouched blind test. Adaptive DeepONet produced negative drag on N01. Common Cp comparison for A/S3 and the baseline covers only 32 of 398 faces. Native, pooled and common-grid norms are kept distinct.</p></div>
        <p className="case-value"><strong>Relevant project output:</strong> a reproducible model comparison with common-grid errors, aerodynamic checks and visible failure cases. DeepONet is credited team work, not a sole-authorship claim.</p>
      </article>

      <article id="verification" className="section-shell case-detail">
        <div className="case-heading"><p className="case-status">Archived manufactured-solution study</p><h2>Numerical solver verification</h2><p>Separate discretization error from incomplete solver convergence.</p></div>
        <p>The AE703 team study compared finite differences, node-centred finite volumes and Q1 finite elements with matrix-free Jacobi and conjugate-gradient solvers. Dharaneesh’s recorded focus was integration, error analysis and reporting. The archived reference implementation and report are AI-assisted.</p>
        <div className="equation-panel"><p>Exact solution on the unit square</p><code>φ = 100[x + sin(2πx) sin(πy)]</code><p>Source: ∇²φ = −500π² sin(2πx) sin(πy), with exact Dirichlet values on all four boundaries.</p></div>
        <p>Five grids (9, 17, 33, 65 and 129 nodes per side) and 30 primary solves used a true relative residual tolerance of 10<sup>−6</sup>. Tight CG solves at 10<sup>−11</sup> and a discrete sine-mode reference isolated the remaining algebraic error.</p>
        <div className="portfolio-table-wrap" role="region" aria-label="Poisson convergence results" tabIndex={0}><table className="portfolio-table"><caption>Archived tight-solve results at N = 129; order measured over the final grid interval.</caption><thead><tr><th scope="col">Method</th><th scope="col">L2 error</th><th scope="col">L∞ order</th></tr></thead><tbody><tr><th scope="row">FDM</th><td>0.00853470</td><td>2.00041</td></tr><tr><th scope="row">FVM, exact source integral</th><td>0.00225899</td><td>2.00003</td></tr><tr><th scope="row">Q1 FEM, 2 × 2 quadrature</th><td>0.00401619</td><td>2.00025</td></tr></tbody></table></div>
        <p>All three methods approached second-order nodal accuracy. At N = 129, FDM needed <strong>27,743 Jacobi iterations versus 290 CG iterations</strong> at the primary tolerance, yet Jacobi retained approximately 0.019 maximum algebraic error. Passing the same residual test did not mean equal solution accuracy.</p>
        <div className="case-limit"><h3>Scope of the result</h3><p>This is verification on a smooth manufactured problem, not validation of a general CFD solver. The FVM error ranking depends on exact source integration; midpoint-source FVM would match FDM. These Python results do not establish C++ performance.</p></div>
        <p className="case-value"><strong>Relevant project output:</strong> analytical benchmarks, operator checks, grid convergence, residual diagnostics and reproducible verification tables.</p>
      </article>

      <article id="tool-integration" className="section-shell case-detail">
        <div className="case-heading"><p className="case-status case-status-progress">Working components · Integration in progress</p><h2>Connecting engineering tools in practice</h2><p>OpenFOAM execution, ParaView visualization and MATLAB workflow setup, with explicit completion states.</p></div>
        <p>The solver project contains a local Ollama/Qwen agent with bounded tool adapters, case-local logs and timeouts. The source exposes OpenFOAM stages, CAD/mesh actions and skill lookup. Implemented adapters and installed skills are distinguished from completed engineering runs.</p>
        <div className="integration-grid"><section><h3>OpenFOAM 14</h3><p className="integration-state">Background meshing executed</p><p>The execution log confirms <code>blockMesh</code> completed with <strong>115,200 cells</strong>. Subsequent surface meshing hit dictionary-compatibility errors; a converged flow solution is not verified in this record.</p></section><section><h3>ParaView 5.12.1</h3><p className="integration-state">Visualization demonstrated</p><p>A batch-render script, VTP geometry and saved aircraft image are present, along with isosurface sample outputs. The aircraft is procedural geometry, not a CFD result.</p></section><section><h3>MATLAB</h3><p className="integration-state">Setup present; runtime blocked</p><p>The project skill and sample .m files exist. Prior records report Code Analyzer checks; numerical execution stopped with MathWorks error 5202. Runtime integration is not demonstrated.</p></section></div>
        <figure className="portfolio-figure aircraft-figure"><img src="/portfolio/paraview-aircraft.png" width="1800" height="1080" loading="lazy" alt="Saved ParaView rendering of a procedurally constructed grey aircraft, demonstrating geometry visualization only." /><figcaption>Actual saved ParaView output. No aerodynamic or structural performance is represented.</figcaption></figure>
        <div className="case-columns"><div><h3>A concrete integration case</h3><p>Prepared a sealed 300 × 200 × 200 mm hollow box with a 2 mm wall, 50 m/s external-flow input and a separate 10 kN compression input. These are prescribed conditions, not measured results. No coupled fluid-structure result is claimed.</p></div><div><h3>The next acceptance gate</h3><p>Successful surface meshing and mesh-quality checks, documented convergence, exported fields and repeatable post-processing. The starter mesh has no near-wall prism layers; stress, drag and pressure results remain unverified.</p></div></div>
        <p className="case-value"><strong>Relevant project scope:</strong> one bounded adapter and a repeatable reference case with inspectable logs and clear failure reporting. End-to-end autonomous simulation remains development work.</p>
      </article>

      <section className="portfolio-close"><div className="section-shell"><p className="kicker">From evidence to a defined scope</p><h2>Start with one engineering decision.</h2><p>Discuss a CFD study, surrogate feasibility assessment, numerical verification task or repeatable workflow. Agree the baseline, outputs and acceptance checks before work begins.</p><div className="portfolio-actions"><a className="primary-link" href="/#contact">Discuss your study</a><a className="text-link" href={pdf} download>Download the full portfolio</a></div><p className="portfolio-note">The PDF includes the source register and evaluation qualifications. New-geometry generalization, experimental validation, transformer closure learning and fully autonomous simulation are not established capabilities in these case studies.</p></div></section>
      <footer className="section-shell site-footer"><a className="wordmark" href="/">solve<span>D</span></a><p>Engineering evidence for clearly defined decisions.</p><p>Academic team work and prototype integration. Scope confirmed before work begins.</p></footer>
    </main>
  );
}


