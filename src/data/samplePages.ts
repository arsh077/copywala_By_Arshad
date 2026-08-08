import { SamplePage } from "../types";

export const samplePages: SamplePage[] = [
  {
    id: "protected-article",
    title: "🔒 Protected Legal & Technical Article",
    badge: "user-select: none + Right Click Blocked",
    description: "Simulates a site with copy-protection enabled (CSS user-select: none, right-click blocked, copy event prevented).",
    isProtected: true,
    contentHtml: `
      <div class="space-y-4 select-none cursor-not-allowed bg-white p-6 rounded-xl border border-slate-200 text-slate-800 shadow-xs">
        <div class="inline-flex items-center gap-2 px-3 py-1 bg-red-50 text-red-600 text-xs font-semibold rounded-full border border-red-200">
          🔒 Copyright Protected (Copy Disabled)
        </div>
        <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Quantum Computing Architecture Overview & Proprietary Algorithms</h2>
        <p class="text-slate-600 leading-relaxed text-base">
          Quantum supremacy is achieved when a quantum computer performs a calculation that no classical supercomputer can complete in a reasonable timeframe. Modern superconducting transmon qubits operate at cryogenic temperatures near absolute zero (15 millikelvin), utilizing microwave pulses for single-qubit rotations and two-qubit entangling gates.
        </p>
        <p class="text-slate-600 leading-relaxed text-base">
          The quantum error correction protocol uses surface codes where physical qubits are arranged in a 2D lattice. Shor's algorithm provides exponential speedup for integer factorization, threatening conventional RSA-2048 public-key encryption schemes.
        </p>
        <div class="p-4 bg-slate-900 rounded-lg border border-slate-800 font-mono text-xs text-emerald-400">
          PROPRIETARY_KEY = "QK_98432_ALPHA_TRANSGENIC_ENTANGLEMENT_773";
        </div>
      </div>
    `
  },
  {
    id: "product-table",
    title: "📊 E-Commerce Specifications & Data Table",
    badge: "Tabular Data + Prices",
    description: "Complex table with product specs, hardware comparisons, and price listings ready for AI Table Extraction.",
    hasTables: true,
    contentHtml: `
      <div class="space-y-4 bg-white p-6 rounded-xl border border-slate-200 text-slate-800 shadow-xs">
        <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight mb-2">Enterprise AI Accelerator Specs 2026</h2>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm text-slate-700 border-collapse">
            <thead>
              <tr class="border-b border-slate-200 text-slate-500 bg-slate-50 font-semibold">
                <th class="p-3">Model</th>
                <th class="p-3">VRAM (HBM3e)</th>
                <th class="p-3">FP8 Performance</th>
                <th class="p-3">TDP Wattage</th>
                <th class="p-3">Unit Price</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3 font-semibold text-indigo-600">TensorPro X-100</td>
                <td class="p-3">192 GB</td>
                <td class="p-3">4.2 PFLOPS</td>
                <td class="p-3">700W</td>
                <td class="p-3 font-semibold text-emerald-600">$28,500</td>
              </tr>
              <tr class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3 font-semibold text-purple-600">AuraChip Ultra 9</td>
                <td class="p-3">128 GB</td>
                <td class="p-3">3.1 PFLOPS</td>
                <td class="p-3">500W</td>
                <td class="p-3 font-semibold text-emerald-600">$19,200</td>
              </tr>
              <tr class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3 font-semibold text-blue-600">NeuralEngine S-50</td>
                <td class="p-3">96 GB</td>
                <td class="p-3">2.0 PFLOPS</td>
                <td class="p-3">350W</td>
                <td class="p-3 font-semibold text-emerald-600">$12,800</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `
  },
  {
    id: "scanned-image-ocr",
    title: "📸 Scanned Document & Image Text (OCR)",
    badge: "Image Text Extraction",
    description: "An image containing text, receipt details, or code snippets requiring Gemini Vision OCR Snipping Tool.",
    hasImages: true,
    contentHtml: `
      <div class="space-y-4 bg-white p-6 rounded-xl border border-slate-200 text-slate-800 shadow-xs">
        <h2 class="text-2xl font-extrabold text-slate-900 tracking-tight">Scanned Invoices & Document Screenshots</h2>
        <p class="text-sm text-slate-500">Use the <strong class="text-slate-800">📸 Snipping Tool</strong> to draw a box over this synthetic invoice image to extract text via Gemini Vision OCR!</p>
        
        <!-- Synthetic Visual Invoice Banner -->
        <div class="relative w-full p-8 bg-slate-900 rounded-xl border border-slate-800 text-white font-sans shadow-lg overflow-hidden select-none">
          <div class="flex justify-between items-start border-b border-slate-800 pb-4 mb-4">
            <div>
              <div class="text-2xl font-black tracking-wider text-indigo-400">COPYAI CORP.</div>
              <p class="text-xs text-slate-400 mt-0.5">INVOICE #INV-2026-8891</p>
            </div>
            <div class="text-right">
              <span class="px-3 py-1 bg-emerald-500/20 text-emerald-300 text-xs font-bold rounded-full border border-emerald-500/30">PAID IN FULL</span>
              <p class="text-xs text-slate-400 mt-2">Date: Aug 08, 2026</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4 text-xs mb-6 text-slate-300">
            <div>
              <p class="text-indigo-300 font-semibold mb-1">BILLED TO:</p>
              <p class="font-bold text-white">Global Tech Partners Inc.</p>
              <p>742 Evergreen Terrace, Suite 400</p>
              <p>San Francisco, CA 94107</p>
            </div>
            <div class="text-right">
              <p class="text-indigo-300 font-semibold mb-1">PAYMENT DETAILS:</p>
              <p>Method: Stripe Corporate Wire</p>
              <p>Transaction ID: <span class="font-mono text-amber-300">tx_99201823910</span></p>
            </div>
          </div>

          <div class="bg-slate-950/80 p-4 rounded-lg border border-slate-800 font-mono text-xs">
            <div class="flex justify-between border-b border-slate-800 pb-2 font-bold text-indigo-300">
              <span>DESCRIPTION</span>
              <span>QTY x RATE</span>
              <span>AMOUNT</span>
            </div>
            <div class="flex justify-between py-2 border-b border-slate-800/60 text-slate-300">
              <span>Enterprise CopyAI Seat Licensing</span>
              <span>50 x $49.00</span>
              <span>$2,450.00</span>
            </div>
            <div class="flex justify-between py-2 border-b border-slate-800/60 text-slate-300">
              <span>Gemini Vision OCR API Bandwidth</span>
              <span>100K x $0.01</span>
              <span>$1,000.00</span>
            </div>
            <div class="flex justify-between pt-3 font-bold text-sm text-emerald-400">
              <span>TOTAL DUE & PAID</span>
              <span></span>
              <span>$3,450.00 USD</span>
            </div>
          </div>
        </div>
      </div>
    `
  }
];
