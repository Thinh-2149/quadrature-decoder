module quadrature_decoder(
    input logic clk,
    input logic rst,
    input logic [1:0] ab,
    output logic [15:0] position,
    output logic invalid
);
logic [1:0] previous;
always_ff @(posedge clk) begin
    if (rst) begin previous <= 0; position <= 0; invalid <= 0; end
    else begin
        previous <= ab;
        invalid <= 0;
        case ({previous,ab})
            4'b0001,4'b0111,4'b1110,4'b1000: position <= position + 1'b1;
            4'b0010,4'b1011,4'b1101,4'b0100: position <= position - 1'b1;
            default: invalid <= (previous ^ ab) == 2'b11;
        endcase
    end
end
endmodule
