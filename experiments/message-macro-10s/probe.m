#import <Metal/Metal.h>
#include <stdio.h>
int main(){@autoreleasepool{puts(MTLCreateSystemDefaultDevice().name.UTF8String?:"none");}}
