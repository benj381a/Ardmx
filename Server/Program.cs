using System;

namespace Server;

class Program
{
    static void Main(string[] args)
    {
        /*
         * TODO: GUI serving
         * TODO: File Reading/Importing
         * TODO: Interface creation
         * TODO: Protocol Reading/Reciving
         * TODO: Protocol Writing/Sending
         * TODO: Connection/Processing
         */
        Console.WriteLine((new Interfaces.Ip("a",0x0302010a,0x00ffffff)).Sum(3,7));
        //UI.Gui.Serve();
    }
}