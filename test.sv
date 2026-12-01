`timescale 1ns/1ps
module test;
    logic clk;
    logic rst;
    logic [1:0] ab;
    logic [15:0] position;
    logic invalid;
    quadrature_decoder dut(.*);
    integer csv, cycle=0, checks=0, i;
    task tick;
        begin
            #4; clk=1; #1; cycle=cycle+1;
            $fwrite(csv,"%0d,%0h,%0h,%0h\n",cycle,ab,position,invalid);
            #4; clk=0; #1;
        end
    endtask
    task check(input logic passed, input string message);
        begin
            checks=checks+1;
            if(passed !== 1'b1) $fatal(1,"Cycle %0d: %s",cycle,message);
        end
    endtask
task sample(input [1:0] value, input integer expected, input bit fault);
    begin ab=value; tick;
        check($signed(position)==expected && invalid==fault,"quadrature transition");
    end
endtask
    initial begin
        $dumpfile("build/trace.vcd"); $dumpvars(0,test);
        csv=$fopen("build/samples.csv","w");
        if(!csv) $fatal(1,"Cannot open sample file");
        $fdisplay(csv,"cycle,ab,position,invalid");
        clk=0; rst=1; ab=0;
        tick; rst=0;
        sample(1,1,0); sample(3,2,0); sample(2,3,0); sample(0,4,0);
        sample(2,3,0); sample(3,2,0); sample(1,1,0); sample(0,0,0);
        sample(3,0,1); sample(3,0,0); sample(1,-1,0);
        $display("PASS: %0d checks, %0d clock edges",checks,cycle);
        $fclose(csv); $finish;
    end
    initial begin #1000000; $fatal(1,"Testbench timeout"); end
endmodule
