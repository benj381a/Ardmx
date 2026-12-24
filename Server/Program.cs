using System;
using System.Runtime.CompilerServices;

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

        foreach (Data.Connection conn in Data.GetConnections())
        {
            Console.WriteLine($"From: {conn.from} Conf: {conn.conf} To: {conn.to}");
        }
        /*
        Interfaces.Ip ipintf = new Interfaces.Ip("test",args[0]);
        ipintf.RecivedIPPacket += (sender, bytes) =>
        {
            Console.WriteLine(BitConverter.ToString(bytes));
            ipintf.SendPacket(new byte[]
            {
                0xFF,0xFF,0xFF,0xFF,0xFF,0xFF,
                0x4A,0xBB,0x35,0xD0,0x31,0x4A,
                0x08,0x06,0x00,0x01,0x08,0x00,
                0x06,0x04,0x00,0x01,0x4A,0xBB,
                0x35,0xD0,0x31,0x4A,0x20,0x36,
                0x7C,0x0A,0x00,0x00,0x00,0x00,
                0x00,0x00,0x20,0x36,0x7C,0x0B
            });
        };*/
        //UI.Gui.Serve();
    }
}