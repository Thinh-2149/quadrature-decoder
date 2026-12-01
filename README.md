# Quadrature Dial Decoder

Sample consecutive Gray-coded A/B states. Valid forward and reverse edges change a signed 16-bit position (two’s complement, wraps). A two-bit jump raises an error pulse and resynchronizes the previous-state register.

[Interactive demo](https://thinh-2149.github.io/quadrature-decoder/) · [GitHub Actions](https://github.com/Thinh-2149/quadrature-decoder/actions/workflows/verify.yml)

## Block diagram

```mermaid
flowchart LR
    n0["A/B sample"]
    n1["Transition decoder"]
    n2["Signed position"]
    n0 --> n1 --> n2
```

## Signal interface

| Signal | Direction | Width | Meaning |
| --- | --- | ---: | --- |
| `clk` | Input | 1 | Rising-edge clock. |
| `rst` | Input | 1 | Synchronous active-high reset. |
| `ab` | Input | 2 | Synchronous A/B pair. Forward order is 00, 01, 11, 10. |
| `position` | Output | 16 | Two’s-complement edge count. |
| `invalid` | Output | 1 | One-cycle indication of a two-bit transition. |

All sequential state changes on the rising edge of `clk`. Assert `rst` high across a rising edge to reset the controller. Inputs are assumed synchronous in this educational design.

## Try the lab

- **One forward turn.** Four edges add four.
- **Reverse the turn.** Return to position zero.
- **Jump from 00 to 11.** Flag error and hold position.

The live controls use an independent JavaScript model. Open **Recorded RTL samples** for post-edge values written by the SystemVerilog testbench. Hardware ports are hexadecimal, and the cycle counter is decimal. The sample viewer lets you choose any contiguous window from the run.

## Reproduce

On Ubuntu, install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run:

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. The self-checking testbench stops on the first mismatch. The script also synthesizes the design and checks the netlist with Yosys. The **rtl-verification** Actions artifact includes `trace.vcd`, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. After deployment, a browser check opens the public page at 390 px, runs the three scenarios, checks the source link and opens the recorded samples.
