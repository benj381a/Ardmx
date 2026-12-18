#include "stdio.h"
#include "stdlib.h"
#include "unistd.h"

#include "string.h"
#include "fcntl.h"

#include "sys/ioctl.h"

#include "linux/if.h"
#include "linux/if_tun.h"

#include "signal.h"


static int tap_open(char *dev){
    struct ifreq ifr;
    
    int fd = open("/dev/net/tun", O_RDWR);
    if (fd < 0){
        return -1; //failed to open tun/tap
    }

    memset(&ifr, 0, sizeof(ifr)); //clear the data at ifr
    ifr.ifr_flags = IFF_TAP | IFF_NO_PI; //tap device with no packet information

    if (*dev){
        strncpy(ifr.ifr_name, dev, IFNAMSIZ - 1); // set the name
    }
    int e = ioctl(fd,TUNSETIFF, (void *)&ifr);
    if (e < 0){
        close(fd);
        return -2; //failed to connect to device
    }

    strcpy(dev, ifr.ifr_name);
    return fd;
}

int tapfd;

//make sure to close the connection before quiting
void signal_handler(int sig) {
    close(tapfd);
    exit(1);
}

int main(){
    unsigned char name[20];
    
    strcpy(name,"test");
    
    tapfd = tap_open(name);
    if(tapfd < 0){
        // some error occured in tap_open
        printf("could not open ip interface: %s (%d)\n", name, tapfd);
        return 0;
    }
    
    // register signals for proper termination
    signal(SIGHUP,signal_handler);
    signal(SIGTERM,signal_handler);
    signal(SIGKILL,signal_handler);
    signal(SIGSTOP,signal_handler);
    signal(SIGINT,signal_handler);
    
    
    unsigned char buff[1500]; //mtu
    
    int i;
    int numbytes = 0;

ReadPacket:
    numbytes = read(tapfd, buff, 1500);

    if (numbytes<=0){ //no packet was found, wait a litle and try again
        usleep(100);
        goto ReadPacket;
    }

    printf("\tTAP Data:");
    for (i = 0; i < numbytes; i++)
    {
        printf("%02x:", buff[i]);
    }
    printf("\n\n");

    goto ReadPacket;

    close(tapfd);
	return 0;
}